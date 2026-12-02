const { beforeAll: before, afterAll: after, test } = require('@jest/globals');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createApp } = require('../app');

let server;
let base;
const logged = [];
before(async () => {
  server = createApp({ log: line => logged.push(line) }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
});

test('GET / returns the requested greeting and records its timestamp', async () => {
  const response = await fetch(base);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'KT3 App');
  assert.match(logged.at(-1), /^\d{4}-\d{2}-\d{2}T\S+ GET \/$/);
});
test('GET /health returns JSON', async () => {
  const response = await fetch(base + '/health');
  assert.equal(response.status, 200);
  assert.deepEqual(JSON.parse(await response.text()), { status: 'ok' });
});
