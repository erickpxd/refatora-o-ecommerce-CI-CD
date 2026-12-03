const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const source = readFileSync(join(__dirname, 'http-telemetry.cjs'), 'utf8');

function loadRuntime(env) {
  class Server extends EventEmitter {}

  const exports = [];
  const stdout = [];
  const subscribers = new Map();
  let flush;
  const metrics = new Server();
  metrics.listen = () => ({ unref() {} });

  runInNewContext('(function(){' + source + '\n})()', {
    process: { env: { OTEL_EXPORTER_OTLP_ENDPOINT: 'http://collector:4318', ...env }, hrtime: process.hrtime },
    console: { log: (line) => stdout.push(JSON.parse(line)), error: console.error },
    require(name) {
      if (name === 'node:http') return {
        Server,
        createServer(handler) {
          metrics.on('request', handler);
          return metrics;
        },
      };
      if (name === 'node:diagnostics_channel') return {
        channel: (name) => ({ subscribe: (handler) => subscribers.set(name, handler) }),
      };
      return require(name);
    },
    setInterval(callback) {
      flush = callback;
      return { unref() {} };
    },
    AbortSignal,
    async fetch(url, request) {
      exports.push([url, JSON.parse(request.body)]);
      return { ok: true };
    },
  });

  return { Server, exports, stdout, subscribers, metrics, flush };
}

function response() {
  const res = new EventEmitter();
  res.headers = {};
  res.setHeader = (key, value) => { res.headers[key] = value; };
  res.writeHead = (status) => {
    res.statusCode = status;
    return res;
  };
  res.end = (body) => {
    res.body = body;
    res.writableFinished = true;
    res.emit('finish');
    res.emit('close');
  };
  return res;
}

function getSpans(runtime) {
  return runtime.exports.find(([url]) => url.endsWith('/v1/traces'))[1].resourceSpans[0].scopeSpans[0].spans;
}

test('propaga o rastreio do catálogo e correlaciona logs de frontend e API', async () => {
  const web = loadRuntime({ OTEL_SERVICE_NAME: 'qatu-frontend', QATU_INTERNAL_API_URL: 'http://api:3000' });
  const api = loadRuntime({ OTEL_SERVICE_NAME: 'qatu-api', QATU_ACCEPT_TRACE_CONTEXT: 'true' });
  const apiServer = new api.Server();
  apiServer.on('request', (_req, res) => res.writeHead(200).end());
  const webServer = new web.Server();
  webServer.on('request', (_req, res) => {
    const headers = {};
    const request = {
      origin: 'http://api:3000',
      path: '/products/all?search=private-query',
      addHeader(key, value) { headers[key] = value; },
    };
    web.subscribers.get('undici:request:create')({ request });
    const apiResponse = response();
    apiServer.emit('request', { method: 'GET', url: request.path, headers }, apiResponse);
    web.subscribers.get('undici:request:headers')({ request, response: apiResponse });
    res.writeHead(200).end();
  });
  const webResponse = response();
  webServer.emit('request', {
    method: 'GET', url: '/api/products/all?search=private-query',
    headers: { authorization: 'Bearer private-token' },
  }, webResponse);
  await web.flush();
  await api.flush();

  const [client, server] = getSpans(web);
  const [backend] = getSpans(api);
  assert.equal(client.parentSpanId, server.spanId);
  assert.equal(backend.parentSpanId, client.spanId);
  assert.equal(backend.traceId, server.traceId);
  assert.equal(webResponse.headers['x-qatu-trace-id'], server.traceId);
  assert.equal(web.stdout[0].trace_id, api.stdout[0].trace_id);
  assert.equal(web.stdout[0].route, '/api/products/all');
  assert.equal(api.stdout[0].route, '/products/all');
  assert.doesNotMatch(JSON.stringify([web.exports, api.exports]), /private-query|private-token/);
});

test('registra erro 5xx, preserva o erro e conta uma resposta por requisição', async () => {
  const runtime = loadRuntime({ OTEL_SERVICE_NAME: 'qatu-messages', QATU_METRICS_PATH: '/stats' });
  const server = new runtime.Server();
  const res = response();
  server.on('request', (_req, res) => res.writeHead(503).end());
  server.emit('request', { method: 'POST', url: '/messages/123', headers: {} }, res);
  const metrics = response();
  runtime.metrics.emit('request', { url: '/stats' }, metrics);
  await runtime.flush();

  assert.equal(res.statusCode, 503);
  assert.equal(getSpans(runtime)[0].status.code, 2);
  assert.equal(runtime.stdout.length, 1);
  assert.equal(runtime.stdout[0].level, 'ERROR');
  assert.equal(runtime.stdout[0].route, '/messages/*');
  assert.match(metrics.body, /qatu_http_requests_total\{service="qatu-messages",status_class="5xx"\} 1/);
  assert.match(metrics.body, /qatu_telemetry_dropped_total 0/);
});
