import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('notification routes', () => {
  it('lists seeded notifications and filters by read state', async () => {
    const app = createApp();
    const all = await request(app).get('/api/node/v1/notifications').expect(200);
    assert.equal(all.body.data.length, 2);

    const unread = await request(app).get('/api/node/v1/notifications?read=false').expect(200);
    assert.equal(unread.body.data.length, 2);
    const read = await request(app).get('/api/node/v1/notifications?read=true').expect(200);
    assert.equal(read.body.data.length, 0);
  });

  it('creates a validated notification', async () => {
    const response = await request(createApp())
      .post('/api/node/v1/notifications')
      .send({ title: '集成验证', content: 'Node 服务已收到新通知。', level: 'success' })
      .expect(201);

    assert.equal(response.body.data.title, '集成验证');
    assert.equal(response.body.data.level, 'success');
    assert.equal(response.body.data.read, false);
    assert.ok(response.body.data.id);
  });

  it('rejects invalid input and malformed JSON', async () => {
    const app = createApp();
    const invalid = await request(app)
      .post('/api/node/v1/notifications')
      .send({ title: '', content: '' })
      .expect(400);
    assert.equal(invalid.body.code, 400);

    const malformed = await request(app)
      .post('/api/node/v1/notifications')
      .set('Content-Type', 'application/json')
      .send('{"title":')
      .expect(400);
    assert.equal(malformed.body.message, '请求体不是合法的 JSON');
  });

  it('marks a notification as read and returns 404 for unknown ids', async () => {
    const app = createApp();
    const list = await request(app).get('/api/node/v1/notifications').expect(200);
    const id = list.body.data[0].id as string;

    const updated = await request(app).patch(`/api/node/v1/notifications/${id}/read`).expect(200);
    assert.equal(updated.body.data.read, true);

    const missing = await request(app)
      .patch('/api/node/v1/notifications/00000000-0000-0000-0000-000000000000/read')
      .expect(404);
    assert.equal(missing.body.message, '通知不存在');
  });
});
