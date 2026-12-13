"""Run real HTTP load and record HPA scale-out/scale-in. Python 3, kubectl required."""
import argparse
import datetime
import json
import pathlib
import shlex
import subprocess
import time

p = argparse.ArgumentParser()
p.add_argument('--kubeconfig')
p.add_argument('--kubectl', default='kubectl')
p.add_argument('--namespace', default='qatu')
p.add_argument('--output', default='evidence')
p.add_argument('--duration', type=int, default=240)
p.add_argument('--recovery', type=int, default=360)
p.add_argument('--vus', type=int, default=40)
args = p.parse_args()
out = pathlib.Path(args.output)
out.mkdir(parents=True, exist_ok=True)
cmd = shlex.split(args.kubectl) + (['--kubeconfig', args.kubeconfig] if args.kubeconfig else [])


def log_op(message):
    line = f"[{datetime.datetime.now(datetime.timezone.utc).isoformat()}] {message}"
    print(line, flush=True)
    with (out / 'operations.log').open('a', encoding='utf-8') as f:
        f.write(line + '\n')


def kubectl(*parts, data=None):
    return subprocess.check_output(cmd + list(parts), input=data, text=True, encoding='utf-8')


def kubectl_logged(*parts, data=None):
    cmd_str = ' '.join(cmd + list(parts))
    log_op(f"$ {cmd_str}")
    output = kubectl(*parts, data=data)
    if output.strip():
        log_op(output.strip())
    return output


def snapshot(phase):
    hpas = json.loads(kubectl('-n', args.namespace, 'get', 'hpa', '-o', 'json'))
    deployments = json.loads(kubectl('-n', args.namespace, 'get', 'deployments', '-o', 'json'))
    record = {
        'time': datetime.datetime.now(datetime.timezone.utc).isoformat(),
        'phase': phase,
        'hpas': hpas,
        'deployments': deployments,
    }
    with (out / 'samples.jsonl').open('a', encoding='utf-8') as f:
        f.write(json.dumps(record) + '\n')
    summary_items = [
        (
            h['metadata']['name'],
            h.get('status', {}).get('currentReplicas'),
            h.get('status', {}).get('desiredReplicas'),
            h.get('status', {}).get('currentMetrics'),
        )
        for h in hpas['items']
    ]
    print(record['time'], phase, summary_items, flush=True)
    return record


script = (
    '''import http from 'k6/http';
import { check } from 'k6';
export const options = {
 scenarios: {
  api: {executor:'constant-vus', vus:VUS_COUNT, duration:'DURATIONs', exec:'api'},
  frontend: {executor:'constant-vus', vus:VUS_COUNT, duration:'DURATIONs', exec:'frontend'}
 },
 thresholds: {'http_req_failed{service:api}':['rate<0.01'],
              'http_req_failed{service:frontend}':['rate<0.01']}
};
export function api() { check(http.get('http://api:3000/products/all', {tags:{service:'api'}}), {'api 200': r=>r.status===200}); }
export function frontend() { check(http.get('http://frontend:3001/', {tags:{service:'frontend'}}), {'frontend 200': r=>r.status===200}); }
'''
    .replace('DURATION', str(args.duration))
    .replace('VUS_COUNT', str(args.vus))
)
name = 'hpa-load-' + str(int(time.time()))
config = {
    'apiVersion': 'v1',
    'kind': 'ConfigMap',
    'metadata': {'name': name, 'namespace': args.namespace},
    'data': {'load.js': script},
}
job = {
    'apiVersion': 'batch/v1',
    'kind': 'Job',
    'metadata': {'name': name, 'namespace': args.namespace},
    'spec': {
        'backoffLimit': 0,
        'activeDeadlineSeconds': args.duration + 180,
        'ttlSecondsAfterFinished': 3600,
        'template': {
            'spec': {
                'restartPolicy': 'Never',
                'containers': [
                    {
                        'name': 'k6',
                        'image': 'grafana/k6:0.57.0',
                        'args': ['run', '/scripts/load.js'],
                        'resources': {
                            'requests': {'cpu': '100m', 'memory': '128Mi'},
                            'limits': {'cpu': '1000m', 'memory': '512Mi'},
                        },
                        'volumeMounts': [{'name': 'script', 'mountPath': '/scripts'}],
                    }
                ],
                'volumes': [{'name': 'script', 'configMap': {'name': name}}],
            }
        },
    },
}

log_op(f"Temporary test resources: ConfigMap/{name} and Job/{name} in namespace {args.namespace} (vus={args.vus}, duration={args.duration}s, recovery={args.recovery}s)")
kubectl_logged('-n', args.namespace, 'wait', '--for=condition=ScalingActive', 'hpa/api', 'hpa/frontend', '--timeout=180s')
baseline = snapshot('baseline')
records = [baseline]
succeeded = False
try:
    kubectl_logged('apply', '-f', '-', data=json.dumps(config))
    kubectl_logged('apply', '-f', '-', data=json.dumps(job))
    deadline = time.monotonic() + args.duration + 200
    while time.monotonic() < deadline:
        records.append(snapshot('load'))
        state = json.loads(kubectl('-n', args.namespace, 'get', 'job', name, '-o', 'json'))['status']
        if state.get('succeeded') or state.get('failed'):
            succeeded = bool(state.get('succeeded'))
            break
        time.sleep(15)
    try:
        load_logs = kubectl('-n', args.namespace, 'logs', 'job/' + name)
        (out / 'load.log').write_text(load_logs, encoding='utf-8')
    except subprocess.CalledProcessError as exc:
        log_op(f"Warning: unable to read logs from job/{name}: {exc}")
finally:
    kubectl_logged('delete', 'job', name, '-n', args.namespace, '--ignore-not-found=true')
    kubectl_logged('delete', 'configmap', name, '-n', args.namespace, '--ignore-not-found=true')

deadline = time.monotonic() + args.recovery
while time.monotonic() < deadline:
    records.append(snapshot('recovery'))
    time.sleep(15)


def ready(record, deploy_name):
    return next(
        d for d in record['deployments']['items'] if d['metadata']['name'] == deploy_name
    ).get('status', {}).get('readyReplicas', 0)


results = {}
for svc in ['api', 'frontend']:
    initial = ready(baseline, svc)
    peak = max(ready(r, svc) for r in records if r['phase'] == 'load')
    final = ready(records[-1], svc)
    results[svc] = {
        'initial': initial,
        'peak': peak,
        'final': final,
        'passed': initial == 1 and peak > initial and final == initial,
    }
summary = {'resource_name': name, 'vus': args.vus, 'http_load_passed': succeeded, 'results': results}
(out / 'summary.json').write_text(json.dumps(summary, indent=2), encoding='utf-8')
print(json.dumps(summary, indent=2), flush=True)
raise SystemExit(0 if succeeded and all(r['passed'] for r in results.values()) else 1)
