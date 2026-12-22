import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import type { MenuItem } from '@aurora/shared';
import { createApp } from '../src/app.js';
import { DEMO_ADMIN_PASSWORD } from '../src/auth/password.js';

function flatten(items: MenuItem[]): MenuItem[] {
  return items.flatMap((item) => [item, ...flatten(item.children ?? [])]);
}

async function adminAgent(app: ReturnType<typeof createApp>) {
  const agent = request.agent(app);
  await agent
    .post('/api/node/v1/auth/login')
    .send({ username: 'admin', password: DEMO_ADMIN_PASSWORD })
    .expect(200);
  return agent;
}

describe('menu and role RBAC routes', () => {
  it('returns multi-level navigation and separate button permissions for admin', async () => {
    const admin = await adminAgent(createApp());
    const navigation = await admin.get('/api/node/v1/menus/navigation').expect(200);
    assert.ok(navigation.body.data.menus.length >= 4);
    assert.ok(
      flatten(navigation.body.data.menus).some((item) =>
        item.children?.some((child) => child.children?.length),
      ),
    );
    assert.equal(
      flatten(navigation.body.data.menus).some((item) => item.type === 'BUTTON'),
      false,
    );
    assert.ok(navigation.body.data.permissions.includes('system:user:create'));
    assert.ok(navigation.body.data.permissions.includes('system:role:permission'));

    const menus = await admin.get('/api/node/v1/menus').expect(200);
    const buttons = flatten(menus.body.data).filter((item) => item.type === 'BUTTON');
    assert.ok(buttons.some((item) => item.permission === 'system:user:create'));
    assert.ok(buttons.every((item) => item.builtIn));
  });

  it('supports custom menu CRUD while protecting built-in structure', async () => {
    const admin = await adminAgent(createApp());
    const directory = await admin
      .post('/api/node/v1/menus')
      .send({
        name: 'reports',
        title: '报表中心',
        type: 'DIRECTORY',
        path: '/reports',
        icon: 'DataAnalysis',
        sortOrder: 60,
      })
      .expect(201);
    const menu = await admin
      .post('/api/node/v1/menus')
      .send({
        parentId: directory.body.data.id,
        name: 'reports-daily',
        title: '日报',
        type: 'MENU',
        path: '/reports/daily',
        permission: 'reports:daily:view',
        sortOrder: 61,
      })
      .expect(201);
    const button = await admin
      .post('/api/node/v1/menus')
      .send({
        parentId: menu.body.data.id,
        name: 'btn-reports-export',
        title: '导出日报',
        type: 'BUTTON',
        permission: 'reports:daily:export',
        sortOrder: 611,
      })
      .expect(201);
    assert.equal(button.body.data.type, 'BUTTON');

    await admin
      .patch(`/api/node/v1/menus/${menu.body.data.id}`)
      .send({ title: '每日报表' })
      .expect(200);
    await admin.delete(`/api/node/v1/menus/${directory.body.data.id}`).expect(409);
    await admin.delete(`/api/node/v1/menus/${button.body.data.id}`).expect(200);
    await admin.delete(`/api/node/v1/menus/${menu.body.data.id}`).expect(200);
    await admin.delete(`/api/node/v1/menus/${directory.body.data.id}`).expect(200);

    const all = await admin.get('/api/node/v1/menus').expect(200);
    const builtIn = flatten(all.body.data).find((item) => item.name === 'system-users');
    assert.ok(builtIn);
    await admin.delete(`/api/node/v1/menus/${builtIn.id}`).expect(409);
    await admin.patch(`/api/node/v1/menus/${builtIn.id}`).send({ path: '/hacked' }).expect(409);
  });

  it('enforces page and button permissions for a custom role', async () => {
    const app = createApp();
    const admin = await adminAgent(app);
    const menus = flatten(
      (await admin.get('/api/node/v1/menus').expect(200)).body.data,
    ) as MenuItem[];
    const byName = new Map(menus.map((menu) => [menu.name, menu.id]));
    const role = await admin
      .post('/api/node/v1/roles')
      .send({
        code: 'USER_ADMIN',
        name: '用户管理员',
        description: '仅可查看并新增用户',
        menuIds: ['system', 'system-users', 'btn-user-create'].map((name) => byName.get(name)),
      })
      .expect(201);
    assert.ok(role.body.data.menuIds.length === 3);

    await admin
      .post('/api/node/v1/roles')
      .send({ code: 'USER_ADMIN', name: '重复角色' })
      .expect(409);
    await admin.patch('/api/node/v1/roles/1').send({ name: '不可修改' }).expect(409);

    const created = await admin
      .post('/api/node/v1/users')
      .send({
        username: 'limited',
        displayName: '受限管理员',
        email: 'limited@aurora.local',
        department: '测试组',
        password: 'Member@12345',
        role: 'USER_ADMIN',
      })
      .expect(201);
    assert.equal(created.body.data.role, 'USER_ADMIN');

    const limited = request.agent(app);
    await limited
      .post('/api/node/v1/auth/login')
      .send({ username: 'limited', password: 'Member@12345' })
      .expect(200);
    const navigation = await limited.get('/api/node/v1/menus/navigation').expect(200);
    assert.ok(navigation.body.data.permissions.includes('system:user:create'));
    assert.equal(navigation.body.data.permissions.includes('system:user:status'), false);
    const options = await limited.get('/api/node/v1/roles/options').expect(200);
    assert.ok(options.body.data.some((option: { code: string }) => option.code === 'USER_ADMIN'));

    await limited
      .post('/api/node/v1/users')
      .send({
        username: 'limited_child',
        displayName: '新增成员',
        email: 'limited_child@aurora.local',
        department: '测试组',
        password: 'Member@12345',
      })
      .expect(201);
    const denied = await limited
      .patch(`/api/node/v1/users/${created.body.data.id}/status`)
      .send({ status: 'DISABLED' })
      .expect(403);
    assert.match(denied.body.message, /system:user:status/);
    await limited.get('/api/node/v1/roles').expect(403);
    await admin.delete(`/api/node/v1/roles/${role.body.data.id}`).expect(409);
  });

  it('prevents removing a role that is still assigned to users', async () => {
    const app = createApp();
    const admin = await adminAgent(app);
    const role = await admin
      .post('/api/node/v1/roles')
      .send({ code: 'AUDITOR', name: '审计员', menuIds: [] })
      .expect(201);
    await admin
      .post('/api/node/v1/users')
      .send({
        username: 'auditor',
        displayName: '审计用户',
        email: 'auditor@aurora.local',
        department: '审计组',
        password: 'Member@12345',
        role: 'AUDITOR',
      })
      .expect(201);
    await admin.delete(`/api/node/v1/roles/${role.body.data.id}`).expect(409);
  });
});
