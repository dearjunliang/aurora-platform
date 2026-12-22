import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { DEMO_ADMIN_PASSWORD } from '../src/auth/password.js';

function login(
  agent: ReturnType<typeof request.agent>,
  username = 'admin',
  password = DEMO_ADMIN_PASSWORD,
) {
  return agent.post('/api/node/v1/auth/login').send({ username, password });
}

describe('authentication and user routes', () => {
  it('creates an HttpOnly session and supports me/logout', async () => {
    const agent = request.agent(createApp());
    const loginResponse = await login(agent).expect(200);
    assert.equal(loginResponse.body.data.user.username, 'admin');
    assert.equal(loginResponse.body.data.user.role, 'ADMIN');
    const cookieHeader: unknown = loginResponse.headers['set-cookie'];
    const cookies = Array.isArray(cookieHeader) ? cookieHeader : [cookieHeader];
    assert.match(String(cookies[0]), /HttpOnly/);
    assert.match(String(cookies[0]), /SameSite=Lax/);
    assert.equal(loginResponse.body.data.password, undefined);
    assert.equal(loginResponse.body.data.token, undefined);

    const me = await agent.get('/api/node/v1/auth/me').expect(200);
    assert.equal(me.body.data.user.displayName, '示例管理员');

    await agent.post('/api/node/v1/auth/logout').expect(200);
    await agent.get('/api/node/v1/auth/me').expect(401);
  });

  it('rejects invalid credentials and anonymous user management', async () => {
    const app = createApp();
    const agent = request.agent(app);
    const failed = await login(agent, 'admin', 'wrong-password').expect(401);
    assert.equal(failed.body.message, '登录名或密码错误');
    assert.equal(failed.headers['set-cookie'], undefined);

    await request(app).get('/api/node/v1/users').expect(401);
    const invalid = await login(agent, 'admin', '').expect(400);
    assert.equal(invalid.body.code, 400);
  });

  it('supports admin pagination, creation, search and status changes', async () => {
    const agent = request.agent(createApp());
    await login(agent).expect(200);

    const initial = await agent.get('/api/node/v1/users?page=1&pageSize=10').expect(200);
    assert.equal(initial.body.data.total, 4);

    const created = await agent
      .post('/api/node/v1/users')
      .send({
        username: 'nodeuser',
        displayName: 'Node 用户',
        email: 'nodeuser@aurora.local',
        department: '集成测试组',
        password: 'Member@12345',
      })
      .expect(201);
    assert.equal(created.body.data.role, 'MEMBER');
    assert.equal(created.body.data.passwordHash, undefined);

    const searched = await agent.get('/api/node/v1/users?keyword=nodeuser').expect(200);
    assert.equal(searched.body.data.total, 1);

    const disabled = await agent
      .patch(`/api/node/v1/users/${created.body.data.id}/status`)
      .send({ status: 'DISABLED' })
      .expect(200);
    assert.equal(disabled.body.data.status, 'DISABLED');

    const selfDisable = await agent
      .patch('/api/node/v1/users/1/status')
      .send({ status: 'DISABLED' })
      .expect(409);
    assert.match(selfDisable.body.message, /不能停用/);
  });

  it('enforces validation, uniqueness and logical deletion', async () => {
    const agent = request.agent(createApp());
    await login(agent).expect(200);
    await agent.post('/api/node/v1/users').send({ username: 'x' }).expect(400);
    await agent
      .post('/api/node/v1/users')
      .send({
        username: 'admin',
        displayName: '重复管理员',
        email: 'other@aurora.local',
        department: '测试组',
        password: 'Member@12345',
      })
      .expect(409);

    const created = await agent
      .post('/api/node/v1/users')
      .send({
        username: 'delete_me',
        displayName: '待删除用户',
        email: 'delete_me@aurora.local',
        department: '测试组',
        password: 'Member@12345',
      })
      .expect(201);
    await agent.delete(`/api/node/v1/users/${created.body.data.id}`).expect(200);
    await agent.delete(`/api/node/v1/users/${created.body.data.id}`).expect(404);
  });

  it('allows members to read but rejects member writes', async () => {
    const app = createApp();
    const admin = request.agent(app);
    await login(admin).expect(200);
    await admin
      .post('/api/node/v1/users')
      .send({
        username: 'member01',
        displayName: '普通成员',
        email: 'member01@aurora.local',
        department: '测试组',
        password: 'Member@12345',
      })
      .expect(201);
    await admin.post('/api/node/v1/auth/logout').expect(200);

    const member = request.agent(app);
    await login(member, 'member01', 'Member@12345').expect(200);
    await member.get('/api/node/v1/users').expect(200);
    await member
      .post('/api/node/v1/users')
      .send({
        username: 'forbidden',
        displayName: '无权限用户',
        email: 'forbidden@aurora.local',
        department: '测试组',
        password: 'Member@12345',
      })
      .expect(403);
  });
});
