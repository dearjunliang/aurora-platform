import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('system routes', () => {
  it('returns health and a traceable response', async () => {
    const response = await request(createApp())
      .get('/api/node/v1/system/health')
      .set('X-Request-Id', 'test-trace-0001')
      .expect(200);

    assert.equal(response.headers['x-request-id'], 'test-trace-0001');
    assert.equal(response.body.code, 0);
    assert.equal(response.body.data.status, 'UP');
    assert.equal(response.body.traceId, 'test-trace-0001');
  });

  it('returns runtime capabilities without process internals', async () => {
    const response = await request(createApp()).get('/api/node/v1/system/info').expect(200);
    assert.equal(response.body.data.framework, 'Express 5');
    assert.ok(response.body.data.capabilities.includes('notifications'));
    assert.equal(response.body.data.pid, undefined);
  });

  it('uses the shared error contract for unknown routes', async () => {
    const response = await request(createApp()).get('/api/node/v1/not-found').expect(404);
    assert.equal(response.body.code, 404);
    assert.equal(response.body.data, null);
    assert.ok(response.body.traceId);
  });
});
