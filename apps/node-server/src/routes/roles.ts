import { Router } from 'express';
import { z } from 'zod';
import type { Role } from '@aurora/shared';
import { sendError, sendOk } from '../http/respond.js';
import { requireAuth, requirePermission } from '../middleware/auth.js';
import { flattenMenuTree } from '../rbac/menu-utils.js';
import { DuplicateRoleError, type RbacStore } from '../rbac/rbac-store.js';
import type { UserStore } from '../repository/user-store.js';

const codePattern = /^[A-Z][A-Z0-9_]{1,15}$/;
const menuIdsSchema = z.array(z.number().int().positive()).max(500);
const createSchema = z
  .object({
    code: z
      .string()
      .trim()
      .regex(codePattern, '角色编码需为 2–16 位大写字母、数字或下划线，并以字母开头'),
    name: z.string().trim().min(1, '请输入角色名称').max(50),
    description: z.string().trim().max(200).optional(),
    menuIds: menuIdsSchema.optional(),
  })
  .strict();
const updateSchema = z
  .object({
    name: z.string().trim().min(1).max(50).optional(),
    description: z.string().trim().max(200).optional(),
    menuIds: menuIdsSchema.optional(),
  })
  .strict();
const idSchema = z.coerce.number().int().positive();

async function validMenuIds(
  rbacStore: RbacStore,
  ids: number[] | undefined,
): Promise<Set<number> | null> {
  if (ids === undefined) return new Set();
  const existing = new Set(flattenMenuTree(await rbacStore.listMenus()).map((menu) => menu.id));
  const invalid = ids.some((id) => !existing.has(id));
  return invalid ? null : new Set(ids);
}

export function createRoleRouter(rbacStore: RbacStore, userStore: UserStore): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/', requirePermission(rbacStore, 'system:role:view'), async (req, res, next) => {
    try {
      sendOk(req, res, await rbacStore.listRoles());
    } catch (error) {
      next(error);
    }
  });

  router.get('/options', async (req, res, next) => {
    try {
      sendOk(req, res, await rbacStore.listRoleOptions());
    } catch (error) {
      next(error);
    }
  });

  router.post('/', requirePermission(rbacStore, 'system:role:create'), async (req, res, next) => {
    try {
      const input = createSchema.safeParse(req.body);
      if (!input.success) {
        sendError(req, res, 400, input.error.issues[0]?.message || '角色参数不合法');
        return;
      }
      const validIds = await validMenuIds(rbacStore, input.data.menuIds);
      if (!validIds) {
        sendError(req, res, 400, '菜单权限包含不存在的菜单');
        return;
      }
      const role = await rbacStore.createRole({ ...input.data, menuIds: [...validIds] });
      sendOk(req, res, role, 201);
    } catch (error) {
      if (error instanceof DuplicateRoleError) {
        sendError(req, res, 409, error.message);
        return;
      }
      next(error);
    }
  });

  router.patch('/:id', requirePermission(rbacStore, 'system:role:edit'), async (req, res, next) => {
    try {
      const id = idSchema.safeParse(req.params.id);
      const input = updateSchema.safeParse(req.body);
      if (!id.success || !input.success) {
        sendError(req, res, 400, '角色 ID 或参数不合法');
        return;
      }
      const roles = await rbacStore.listRoles();
      const current: Role | undefined = roles.find((role) => role.id === id.data);
      if (!current) {
        sendError(req, res, 404, '角色不存在');
        return;
      }
      if (current.builtIn && current.code === 'ADMIN') {
        sendError(req, res, 409, 'ADMIN 角色固定拥有全部权限，不允许修改');
        return;
      }
      if (input.data.menuIds !== undefined) {
        const currentUser = res.locals.currentUser as { role: string };
        if (currentUser.role !== 'ADMIN') {
          const navigation = await rbacStore.getNavigation(currentUser.role);
          if (!navigation.permissions.includes('system:role:permission')) {
            sendError(req, res, 403, '缺少按钮权限：system:role:permission');
            return;
          }
        }
        const validIds = await validMenuIds(rbacStore, input.data.menuIds);
        if (!validIds) {
          sendError(req, res, 400, '菜单权限包含不存在的菜单');
          return;
        }
      }
      const updated = await rbacStore.updateRole(id.data, input.data);
      if (!updated) {
        sendError(req, res, 404, '角色不存在');
        return;
      }
      sendOk(req, res, updated);
    } catch (error) {
      next(error);
    }
  });

  router.delete(
    '/:id',
    requirePermission(rbacStore, 'system:role:delete'),
    async (req, res, next) => {
      try {
        const id = idSchema.safeParse(req.params.id);
        if (!id.success) {
          sendError(req, res, 400, '角色 ID 不合法');
          return;
        }
        const role = (await rbacStore.listRoles()).find((item) => item.id === id.data);
        if (!role) {
          sendError(req, res, 404, '角色不存在');
          return;
        }
        if (role.builtIn) {
          sendError(req, res, 409, '内置角色不允许删除');
          return;
        }
        if ((await userStore.countUsersByRole(role.code)) > 0) {
          sendError(req, res, 409, '仍有用户使用该角色，请先调整用户角色');
          return;
        }
        const result = await rbacStore.deleteRole(id.data);
        if (result === 'built_in') {
          sendError(req, res, 409, '内置角色不允许删除');
          return;
        }
        if (result !== 'ok') {
          sendError(req, res, 404, '角色不存在');
          return;
        }
        sendOk(req, res, null);
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}
