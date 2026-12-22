import { Router } from 'express';
import { z } from 'zod';
import type { MenuItem, MenuType } from '@aurora/shared';
import { sendError, sendOk } from '../http/respond.js';
import { requireAuth, requirePermission } from '../middleware/auth.js';
import { flattenMenuTree } from '../rbac/menu-utils.js';
import { DuplicateMenuError, type MenuDeleteResult, type RbacStore } from '../rbac/rbac-store.js';

const menuTypeSchema = z.enum(['DIRECTORY', 'MENU', 'BUTTON']);
const namePattern = /^[a-z][a-z0-9:_-]{1,63}$/;
const permissionPattern = /^[a-z][a-z0-9:_-]*$/;
const pathPattern = /^\/(?:[A-Za-z0-9_:-]+(?:\/[A-Za-z0-9_:-]+)*)?$/;

const createSchema = z
  .object({
    parentId: z.number().int().positive().nullable().optional(),
    name: z
      .string()
      .trim()
      .min(2)
      .max(64)
      .regex(namePattern, '菜单标识只能使用小写字母、数字、冒号、下划线和连字符'),
    title: z.string().trim().min(1, '请输入菜单名称').max(50, '菜单名称不能超过 50 个字符'),
    path: z.string().trim().max(160).optional(),
    icon: z.string().trim().max(50).optional(),
    type: menuTypeSchema,
    permission: z
      .string()
      .trim()
      .max(100)
      .regex(permissionPattern, '权限标识格式不正确')
      .optional(),
    sortOrder: z.number().int().min(-9999).max(9999).optional(),
    visible: z.boolean().optional(),
    enabled: z.boolean().optional(),
  })
  .strict();

const updateSchema = z
  .object({
    title: z.string().trim().min(1).max(50).optional(),
    path: z.string().trim().max(160).optional(),
    icon: z.string().trim().max(50).optional(),
    permission: z.string().trim().max(100).regex(permissionPattern).nullable().optional(),
    sortOrder: z.number().int().min(-9999).max(9999).optional(),
    visible: z.boolean().optional(),
    enabled: z.boolean().optional(),
  })
  .strict();

const idSchema = z.coerce.number().int().positive();

function validateShape(type: MenuType, path: string, permission: string | null): string | null {
  if (path && !pathPattern.test(path)) return '路由路径必须以 / 开头，且不能包含查询参数或尾部斜杠';
  if (type === 'MENU' && !path) return '页面菜单必须配置路由路径';
  if (type === 'DIRECTORY' && path && !pathPattern.test(path)) return '目录路径格式不正确';
  if (type === 'BUTTON' && path) return '按钮节点不能配置路由路径';
  if ((type === 'MENU' || type === 'BUTTON') && !permission)
    return '页面与按钮节点必须配置权限标识';
  return null;
}

function findMenu(items: MenuItem[], id: number): MenuItem | null {
  return flattenMenuTree(items).find((item) => item.id === id) ?? null;
}

export function createMenuRouter(rbacStore: RbacStore): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/navigation', async (req, res, next) => {
    try {
      const user = res.locals.currentUser as { role: string };
      sendOk(req, res, await rbacStore.getNavigation(user.role));
    } catch (error) {
      next(error);
    }
  });

  router.get('/', requirePermission(rbacStore, 'system:menu:view'), async (req, res, next) => {
    try {
      sendOk(req, res, await rbacStore.listMenus());
    } catch (error) {
      next(error);
    }
  });

  router.post('/', requirePermission(rbacStore, 'system:menu:create'), async (req, res, next) => {
    try {
      const input = createSchema.safeParse(req.body);
      if (!input.success) {
        sendError(req, res, 400, input.error.issues[0]?.message || '菜单参数不合法');
        return;
      }
      const data = input.data;
      const shapeError = validateShape(data.type, data.path ?? '', data.permission ?? null);
      if (shapeError) {
        sendError(req, res, 400, shapeError);
        return;
      }
      const menus = await rbacStore.listMenus();
      const parent = data.parentId ? findMenu(menus, data.parentId) : null;
      if (data.parentId && !parent) {
        sendError(req, res, 400, '父级菜单不存在');
        return;
      }
      if (parent && parent.type === 'BUTTON') {
        sendError(req, res, 400, '按钮不能作为父级菜单');
        return;
      }
      if (data.type === 'BUTTON' && parent?.type !== 'MENU') {
        sendError(req, res, 400, '按钮必须挂在页面菜单下');
        return;
      }
      if (
        (data.type === 'MENU' || data.type === 'DIRECTORY') &&
        parent &&
        parent.type !== 'DIRECTORY'
      ) {
        sendError(req, res, 400, '页面和目录只能挂在目录节点下');
        return;
      }
      const created = await rbacStore.createMenu(data);
      sendOk(req, res, created, 201);
    } catch (error) {
      if (error instanceof DuplicateMenuError) {
        sendError(req, res, 409, error.message);
        return;
      }
      next(error);
    }
  });

  router.patch('/:id', requirePermission(rbacStore, 'system:menu:edit'), async (req, res, next) => {
    try {
      const id = idSchema.safeParse(req.params.id);
      const input = updateSchema.safeParse(req.body);
      if (!id.success || !input.success) {
        sendError(req, res, 400, '菜单 ID 或参数不合法');
        return;
      }
      const existing = findMenu(await rbacStore.listMenus(), id.data);
      if (!existing) {
        sendError(req, res, 404, '菜单不存在');
        return;
      }
      const nextPath = input.data.path ?? existing.path;
      const nextPermission =
        input.data.permission === undefined ? existing.permission : input.data.permission;
      const shapeError = validateShape(existing.type, nextPath, nextPermission);
      if (shapeError) {
        sendError(req, res, 400, shapeError);
        return;
      }
      if (existing.builtIn && input.data.path !== undefined && input.data.path !== existing.path) {
        sendError(req, res, 409, '内置菜单不允许修改路由路径');
        return;
      }
      const updated = await rbacStore.updateMenu(id.data, input.data);
      if (!updated) {
        sendError(req, res, 404, '菜单不存在');
        return;
      }
      sendOk(req, res, updated);
    } catch (error) {
      next(error);
    }
  });

  router.delete(
    '/:id',
    requirePermission(rbacStore, 'system:menu:delete'),
    async (req, res, next) => {
      try {
        const id = idSchema.safeParse(req.params.id);
        if (!id.success) {
          sendError(req, res, 400, '菜单 ID 不合法');
          return;
        }
        const result: MenuDeleteResult = await rbacStore.deleteMenu(id.data);
        if (result === 'not_found') {
          sendError(req, res, 404, '菜单不存在');
          return;
        }
        if (result === 'built_in') {
          sendError(req, res, 409, '内置菜单不允许删除');
          return;
        }
        if (result === 'has_children') {
          sendError(req, res, 409, '请先删除子菜单');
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
