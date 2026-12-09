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
args = p.parse_args()
out = pathlib.Path(args.output)
out.mkdir(parents=True, exist_ok=True)
cmd = shlex.split(args.kubectl) + (['--kubeconfig', args.kubeconfig] if args.kubeconfig else [])

def kubectl(*parts, data=None):
    return subprocess.check_output(cmd + list(parts), input=data, text=True, encoding='utf-8')

def snapshot(phase):
    hpas = json.loads(kubectl('-n', args.namespace, 'get', 'hpa', '-o', 'json'))
    deployments = json.loads(kubectl('-n', args.namespace, 'get', 'deployments', '-o', 'json'))
    record = {'time': datetime.datetime.now(datetime.timezone.utc).isoformat(),
              'phase': phase, 'hpas': hpas, 'deployments': deployments}
    with (out / 'samples.jsonl').open('a', encoding='utf-8') as f:
        f.write(json.dumps(record) + '\n')
    print(record['time'], phase,
          [(h['metadata']['name'], h.get('status', {}).get('currentReplicas'),
            h.get('status', {}).get('desiredReplicas')) for h in hpas['items']], flush=True)
    return record

script = '''import http from 'k6/http';
import { check } from 'k6';
export const options = {
 scenarios: {
  api: {executor:'constant-vus', vus:40, duration:'DURATIONs', exec:'api'},
  frontend: {executor:'constant-vus', vus:40, duration:'DURATIONs', exec:'frontend'}
 },
 thresholds: {'http_req_failed{service:api}':['rate<0.01'],
              'http_req_failed{service:frontend}':['rate<0.01']}
};
export function api() { check(http.get('http://api:3000/products/all', {tags:{service:'api'}}), {'api 200': r=>r.status===200}); }
export function frontend() { check(http.get('http://frontend:3001/', {tags:{service:'frontend'}}), {'frontend 200': r=>r.status===200}); }
'''.replace('DURATION', str(args.duration))
name = 'hpa-load-' + str(int(time.time()))
config = {'apiVersion':'v1', 'kind':'ConfigMap',
          'metadata':{'name':name, 'namespace':args.namespace}, 'data':{'load.js':script}}
job = {'apiVersion':'batch/v1', 'kind':'Job', 'metadata':{'name':name, 'namespace':args.namespace},
       'spec':{'backoffLimit':0, 'activeDeadlineSeconds':args.duration + 180,
               'ttlSecondsAfterFinished':3600,
               'template':{'spec':{'restartPolicy':'Never',
                 'containers':[{'name':'k6', 'image':'grafana/k6:0.57.0',
                   'args':['run','/scripts/load.js'],
                   'resources':{'requests':{'cpu':'100m','memory':'128Mi'},
                                'limits':{'cpu':'1000m','memory':'512Mi'}},
                   'volumeMounts':[{'name':'script','mountPath':'/scripts'}]}],
                 'volumes':[{'name':'script','configMap':{'name':name}}]}}}}
kubectl('-n', args.namespace, 'wait', '--for=condition=ScalingActive', 'hpa/api', 'hpa/frontend', '--timeout=180s')
baseline = snapshot('baseline')
records = [baseline]
try:
    kubectl('apply', '-f', '-', data=json.dumps(config))
    kubectl('apply', '-f', '-', data=json.dumps(job))
    deadline = time.monotonic() + args.duration + 200
    succeeded = False
    while time.monotonic() < deadline:
        records.append(snapshot('load'))
        state = json.loads(kubectl('-n', args.namespace, 'get', 'job', name, '-o', 'json'))['status']
        if state.get('succeeded') or state.get('failed'):
            succeeded = bool(state.get('succeeded'))
            break
        time.sleep(15)
    (out / 'load.log').write_text(kubectl('-n', args.namespace, 'logs', 'job/' + name), encoding='utf-8')
finally:
    kubectl('-n', args.namespace, 'delete', 'job', name, '--ignore-not-found=true')
    kubectl('-n', args.namespace, 'delete', 'configmap', name, '--ignore-not-found=true')

deadline = time.monotonic() + args.recovery
while time.monotonic() < deadline:
    records.append(snapshot('recovery'))
    time.sleep(15)

def ready(record, name):
    return next(d for d in record['deployments']['items'] if d['metadata']['name'] == name).get('status', {}).get('readyReplicas', 0)

results = {}
for name in ['api', 'frontend']:
    initial = ready(baseline, name)
    peak = max(ready(r, name) for r in records if r['phase'] == 'load')
    final = ready(records[-1], name)
    results[name] = {'initial':initial, 'peak':peak, 'final':final,
                     'passed':initial == 1 and peak > initial and final == initial}
summary = {'http_load_passed':succeeded, 'results':results}
(out / 'summary.json').write_text(json.dumps(summary, indent=2), encoding='utf-8')
print(json.dumps(summary, indent=2))
raise SystemExit(0 if succeeded and all(r['passed'] for r in results.values()) else 1)
