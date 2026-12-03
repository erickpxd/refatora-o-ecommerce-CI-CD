// Preloaded by Node in the Qatu web, API and messaging containers.
const service = process.env.OTEL_SERVICE_NAME;
const collector = process.env.OTEL_EXPORTER_OTLP_ENDPOINT;
if (!service || !collector) return;

const { AsyncLocalStorage } = require('node:async_hooks');
const { randomBytes } = require('node:crypto');
const diagnostics = require('node:diagnostics_channel');
const http = require('node:http');

const context = new AsyncLocalStorage();
const sampling = process.env.QATU_ACCEPT_TRACE_CONTEXT === 'true';
const apiOrigin = process.env.QATU_INTERNAL_API_URL;
const requests = new Map(['1xx', '2xx', '3xx', '4xx', '5xx', 'aborted'].map(
  (statusClass) => [statusClass, { count: 0, duration: 0 }],
));
const outgoing = new WeakMap();
const validMethods = new Set(['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);
const resource = {
  attributes: [
    attribute('service.name', service),
    attribute('service.instance.id', process.env.HOSTNAME || service),
  ],
};
const scope = { name: 'qatu.http' };
const traces = [];
const logs = [];
let dropped = 0;
let exporting = false;

function attribute(key, value) {
  return { key, value: typeof value === 'number' ? { intValue: String(value) } : { stringValue: value } };
}

function timestamp() {
  return BigInt(Date.now()) * 1_000_000n;
}

function startSpan(parent, name, kind, method) {
  return {
    traceId: parent?.traceId ?? randomBytes(16).toString('hex'),
    spanId: randomBytes(8).toString('hex'),
    parentSpanId: parent?.spanId,
    name,
    kind,
    startTimeUnixNano: String(timestamp()),
    attributes: [attribute('http.request.method', method)],
  };
}

function readParent(header) {
  const match = /^00-([a-f0-9]{32})-([a-f0-9]{16})-[a-f0-9]{2}$/.exec(header || '');
  if (match && !/^0+$/.test(match[1]) && !/^0+$/.test(match[2])) {
    return { traceId: match[1], spanId: match[2] };
  }
}

function enqueue(queue, item) {
  if (queue.length < 1024) queue.push(item);
  else dropped++;
}

function finishSpan(span, status) {
  span.endTimeUnixNano = String(timestamp());
  if (status) span.attributes.push(attribute('http.response.status_code', status));
  if (!status || status >= 500 || (span.kind === 3 && status >= 400)) span.status = { code: 2 };
  enqueue(traces, span);
}

function routeGroup(url) {
  const path = url.split('?')[0];
  if (path === '/') return '/';
  if (path.startsWith('/_next/')) return '/_next/*';
  if (path === '/health') return '/health';
  if (path === '/products/all' || path === '/api/products/all') return path;

  const prefix = path.split('/')[1];
  if (['products', 'auth', 'messages', 'sales', 'seller-requests', 'cart', 'sell', 'seller', 'admin', 'api'].includes(prefix)) {
    return '/' + prefix + '/*';
  }
  return '/other';
}

function observeRequest(server, originalEmit, event, args) {
  const [req, res] = args;
  const method = validMethods.has(req.method) ? req.method : 'OTHER';
  const route = routeGroup(req.url || '/');
  const parent = sampling ? readParent(req.headers.traceparent) : undefined;
  const span = startSpan(parent, method + ' ' + route, 2, method);
  const start = process.hrtime.bigint();
  res.setHeader('x-qatu-trace-id', span.traceId);

  const record = (status) => {
    const duration = Number(process.hrtime.bigint() - start) / 1e9;
    const statusClass = status ? Math.floor(status / 100) + 'xx' : 'aborted';
    const stats = requests.get(statusClass) ?? requests.get('aborted');
    stats.count++;
    stats.duration += duration;

    finishSpan(span, status);
    const level = !status || status >= 500 ? 'ERROR' : status >= 400 ? 'WARN' : 'INFO';
    const body = JSON.stringify({
      event: 'http_request', service, method, route, status, duration_ms: Math.round(duration * 1000),
      level, trace_id: span.traceId, span_id: span.spanId,
    });
    console.log(body);
    enqueue(logs, {
      timeUnixNano: span.endTimeUnixNano,
      traceId: span.traceId,
      spanId: span.spanId,
      severityText: level,
      severityNumber: { INFO: 9, WARN: 13, ERROR: 17 }[level],
      body: { stringValue: body },
    });
  };

  res.once('finish', () => record(res.statusCode));
  res.once('close', () => {
    if (!res.writableFinished) record(0);
  });
  return context.run(span, () => originalEmit.call(server, event, ...args));
}

const emit = http.Server.prototype.emit;
http.Server.prototype.emit = function (event, ...args) {
  // The independent listener below exposes Prometheus metrics for the pod.
  if (event !== 'request' || this === metrics) return emit.call(this, event, ...args);
  return observeRequest(this, emit, event, args);
};

if (apiOrigin) {
  diagnostics.channel('undici:request:create').subscribe(({ request }) => {
    const parent = context.getStore();
    if (!parent || request.origin !== apiOrigin || request.path.split('?')[0] !== '/products/all') return;
    const span = startSpan(parent, 'GET API /products/all', 3, 'GET');
    request.addHeader('traceparent', '00-' + span.traceId + '-' + span.spanId + '-01');
    outgoing.set(request, span);
  });

  function finishOutgoing(request, status) {
    const span = outgoing.get(request);
    if (!span) return;
    outgoing.delete(request);
    finishSpan(span, status);
  }

  diagnostics.channel('undici:request:headers').subscribe(({ request, response }) => {
    finishOutgoing(request, response.statusCode);
  });
  diagnostics.channel('undici:request:error').subscribe(({ request }) => finishOutgoing(request, 0));
}

const metrics = http.createServer((req, res) => {
  if (req.url !== (process.env.QATU_METRICS_PATH || '/metrics')) {
    res.writeHead(404).end();
    return;
  }
  const lines = [
    '# TYPE qatu_http_requests_total counter',
    '# TYPE qatu_http_request_duration_seconds_total counter',
    '# TYPE qatu_telemetry_dropped_total counter',
    'qatu_telemetry_dropped_total ' + dropped,
  ];
  for (const [statusClass, stats] of requests) {
    const labels = 'service="' + service + '",status_class="' + statusClass + '"';
    lines.push('qatu_http_requests_total{' + labels + '} ' + stats.count);
    lines.push('qatu_http_request_duration_seconds_total{' + labels + '} ' + stats.duration);
  }
  res.writeHead(200, { 'content-type': 'text/plain; version=0.0.4' }).end(lines.join('\n') + '\n');
});
metrics.on('error', (error) => console.error(JSON.stringify({ event: 'metrics_listener_error', code: error.code })));
metrics.listen(Number(process.env.QATU_METRICS_PORT || '9464'), '0.0.0.0').unref();

async function send(signal, items) {
  if (!items.length) return;
  const traceSignal = signal === 'traces';
  const body = traceSignal
    ? { resourceSpans: [{ resource, scopeSpans: [{ scope, spans: items }] }] }
    : { resourceLogs: [{ resource, scopeLogs: [{ scope, logRecords: items }] }] };
  try {
    const response = await fetch(collector.replace(/\/$/, '') + '/v1/' + signal, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) dropped += items.length;
    await response.body?.cancel();
  } catch {
    dropped += items.length;
  }
}

setInterval(async () => {
  if (exporting) return;
  exporting = true;
  try {
    await Promise.all([send('traces', traces.splice(0)), send('logs', logs.splice(0))]);
  } finally {
    exporting = false;
  }
}, 2000).unref();
