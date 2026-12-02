const { test } = require('@jest/globals');
const assert = require('node:assert/strict');
const { createApp } = require('../app');

async function handle(url) {
  const handler = createApp({ log() {} }).listeners('request')[0];
  const result = {};
  const response = {
    writeHead(code, headers) { Object.assign(result, { code, headers }); return this; },
    end(body) { result.body = body; },
  };
  await handler({ method: 'GET', url }, response);
  return result;
}

test('root handler produces the greeting', async () => {
  const response = await handle('/');
  assert.equal(response.code, 200);
  assert.equal(response.body, 'KT3 App');
});
test('health handler produces machine-readable readiness', async () => {
  const response = await handle('/health?probe=yes');
  assert.equal(response.code, 200);
  assert.equal(response.headers['content-type'], 'application/json');
  assert.deepEqual(JSON.parse(response.body), { status: 'ok' });
});
