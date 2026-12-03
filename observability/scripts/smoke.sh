#!/usr/bin/env bash
set -euo pipefail

obs=${OBS_NAMESPACE:-qatu-observability}
app=${APP_NAMESPACE:-qatu}
app_url=${APP_URL:-http://127.0.0.1:30080}
api_prefix=${API_PREFIX:-/api}
messages_url=${MESSAGES_URL:-$app_url/api/messages}
prom_url=${PROM_URL:-http://127.0.0.1:9090}
loki_url=${LOKI_URL:-http://127.0.0.1:3100}
tempo_url=${TEMPO_URL:-http://127.0.0.1:3200}

k=(kubectl)
if ! command -v kubectl >/dev/null; then k=(microk8s kubectl); fi
"${k[@]}" -n "$app" get deployments,pods
"${k[@]}" -n "$obs" get deployments,pods,pvc

# Pede a mesma rota que a loja utiliza. Retém só a captura autorizada de cabeçalhos.
headers=$(mktemp)
trap 'rm -f "$headers"' EXIT
for i in {1..5}; do
  curl --max-time 12 -fsS -o /dev/null "$app_url/"
  curl --max-time 12 -fsS -D "$headers" -o /dev/null "$app_url${api_prefix%/}/products/all?page=1&pageSize=4"
  status=$(curl --max-time 12 -sS -o /dev/null -w '%{http_code}' "$messages_url/00000000-0000-4000-8000-000000000001")
  [[ "$status" == 401 || "$status" == 403 ]] || { echo "Status inesperado em Mensagens: $status" >&2; exit 1; }
  sleep 2
done

trace_id=$(awk 'BEGIN{IGNORECASE=1} tolower($1) == "x-qatu-trace-id:" {gsub("\r", "", $2); print $2}' "$headers")
[[ "$trace_id" =~ ^[a-f0-9]{32}$ ]] || { echo 'A rota do catálogo não retornou um trace ID.' >&2; exit 1; }
echo "Trace ID do catálogo: $trace_id"

verified=false
for attempt in {1..18}; do
  trace=$(curl --max-time 5 -fsS "$tempo_url/api/traces/$trace_id" 2>/dev/null || true)
  logs=$(curl --max-time 5 -fsS -G "$loki_url/loki/api/v1/query_range" \
    --data-urlencode "query={service_name=~\"qatu-(frontend|api)\"} |= \"$trace_id\"" \
    --data-urlencode 'limit=20' 2>/dev/null || true)
  if [[ "$trace" == *qatu-frontend* && "$trace" == *qatu-api* && "$logs" == *qatu-frontend* && "$logs" == *qatu-api* ]]; then
    printf 'Tempo e Loki encontraram frontend e API no mesmo trace.\n'
    verified=true
    break
  fi
  sleep 5
done
[[ "$verified" == true ]] || { echo 'O rastreio ou o par de logs não chegou aos backends.' >&2; exit 1; }

query() {
  curl --max-time 5 -fsS -G "$prom_url/api/v1/query" --data-urlencode "query=$1" | python3 -c '
import json, sys
data = json.load(sys.stdin)
samples = data["data"]["result"]
for sample in samples:
    print(sample.get("metric", {}), sample["value"][1])
raise SystemExit(not samples or (len(sys.argv) > 1 and float(samples[0]["value"][1]) < float(sys.argv[1])))
' "${@:2}"
}

query 'count(count by (component) (up{job="qatu"} == 1))' 3
query 'count(up{job="cadvisor"} == 1)' 1
query 'count(up{job="cluster-state"} == 1)' 1
query 'count(kube_node_status_condition{condition="Ready",status="true"} == 1)' 1
query "count(container_memory_working_set_bytes{namespace=\"$app\",container=~\"frontend|api|messages\"})" 3
