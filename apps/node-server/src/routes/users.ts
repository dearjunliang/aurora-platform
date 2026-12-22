import { Router } from 'express';
import { z } from 'zod';
import type { User, UserStatus } from '@aurora/shared';
import { hashPassword } from '../auth/password.js';
import { sendError, sendOk } from '../http/respond.js';
import { requireAuth, requirePermission } from '../middleware/auth.js';
import { DuplicateUserError, type UserStore } from '../repository/user-store.js';
import type { RbacStore } from '../rbac/rbac-store.js';

const listQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(10),
    keyword: z.string().max(100, '搜索词不能超过 100 个字符').optional(),
  })
  .strict();

const createUserSchema = z
  .object({
    username: z
      .string()
      .trim()
      .regex(
        /^[A-Za-z][A-Za-z0-9_]{2,31}$/,
        '登录名需以字母开头，并使用 3–32 位字母、数字或下划线',
      ),
    displayName: z.string().trim().min(1, '请输入显示名称').max(50, '显示名称不能超过 50 个字符'),
    email: z.string().trim().email('邮箱格式不正确').max(100, '邮箱不能超过 100 个字符'),
    department: z.string().trim().min(1, '请输入所属团队').max(80, '所属团队不能超过 80 个字符'),
    password: z.string().min(8, '初始密码至少 8 位').max(128, '初始密码不能超过 128 位'),
    role: z
      .string()
      .trim()
      .regex(/^[A-Z][A-Z0-9_]{1,15}$/, '角色编码格式不正确')
      .optional(),
  })
  .strict();

const statusSchema = z.object({ status: z.enum(['ENABLED', 'DISABLED']) }).strict();
const roleSchema = z
  .object({
    role: z
      .string()
      .trim()
      .regex(/^[A-Z][A-Z0-9_]{1,15}$/, '角色编码格式不正确'),
  })
  .strict();
const idSchema = z.coerce.number().int().positive();

function isDuplicate(error: unknown): boolean {
  return (
    error instanceof DuplicateUserError ||
    (typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'ER_DUP_ENTRY')
  );
}

export function createUserRouter(store: UserStore, rbacStore: RbacStore): Router {
  const router = Router();
  router.use(requireAuth);

  router.get('/', async (req, res, next) => {
    try {
      const query = listQuerySchema.safeParse(req.query);
      if (!query.success) {
        sendError(req, res, 400, '分页或查询参数不合法');
        return;
      }
      sendOk(req, res, await store.pageUsers(query.data));
    } catch (error) {
      next(error);
    }
  });

  router.post('/', requirePermission(rbacStore, 'system:user:create'), async (req, res, next) => {
    try {
      const input = createUserSchema.safeParse(req.body);
      if (!input.success) {
        sendError(req, res, 400, input.error.issues[0]?.message || '用户参数不合法');
        return;
      }
      if (
        (await store.findByUsername(input.data.username)) ||
        (await store.findByEmail(input.data.email))
      ) {
        sendError(req, res, 409, '登录名或邮箱已存在');
        return;
      }
      const passwordHash = await hashPassword(input.data.password);
      const roleCode = input.data.role ?? 'MEMBER';
      if (!(await rbacStore.findRoleByCode(roleCode))) {
        sendError(req, res, 400, '指定的角色不存在');
        return;
      }
      const user = await store.createUser({ ...input.data, role: roleCode, passwordHash });
      sendOk(req, res, user, 201);
    } catch (error) {
      if (isDuplicate(error)) {
        sendError(req, res, 409, '登录名或邮箱已存在');
        return;
      }
      next(error);
    }
  });

  router.patch(
    '/:id/status',
    requirePermission(rbacStore, 'system:user:status'),
    async (req, res, next) => {
      try {
        const id = idSchema.safeParse(req.params.id);
        const input = statusSchema.safeParse(req.body);
        if (!id.success || !input.success) {
          sendError(req, res, 400, '用户 ID 或状态不合法');
          return;
        }
        const currentUser = res.locals.currentUser as User;
        if (id.data === currentUser.id && input.data.status === 'DISABLED') {
          sendError(req, res, 409, '不能停用当前登录的管理员账号');
          return;
        }
        if (!(await store.findById(id.data))) {
          sendError(req, res, 404, '用户不存在或已删除');
          return;
        }
        const updated = await store.updateUserStatus(id.data, input.data.status as UserStatus);
        if (!updated) {
          sendError(req, res, 409, '用户已被其他请求修改，请刷新后重试');
          return;
        }
        sendOk(req, res, updated);
      } catch (error) {
        next(error);
      }
    },
  );

  router.patch(
    '/:id/role',
    requirePermission(rbacStore, 'system:user:role'),
    async (req, res, next) => {
      try {
        const id = idSchema.safeParse(req.params.id);
        const input = roleSchema.safeParse(req.body);
        if (!id.success || !input.success) {
          sendError(req, res, 400, '用户 ID 或角色不合法');
          return;
        }
        const currentUser = res.locals.currentUser as User;
        if (id.data === currentUser.id) {
          sendError(req, res, 409, '不能修改当前登录账号的角色');
          return;
        }
        if (!(await rbacStore.findRoleByCode(input.data.role))) {
          sendError(req, res, 400, '指定的角色不存在');
          return;
        }
        if (!(await store.findById(id.data))) {
          sendError(req, res, 404, '用户不存在或已删除');
          return;
        }
        const updated = await store.updateUserRole(id.data, input.data.role);
        if (!updated) {
          sendError(req, res, 409, '用户已被其他请求修改，请刷新后重试');
          return;
        }
        sendOk(req, res, updated);
      } catch (error) {
        next(error);
      }
    },
  );

  router.delete(
    '/:id',
    requirePermission(rbacStore, 'system:user:delete'),
    async (req, res, next) => {
      try {
        const id = idSchema.safeParse(req.params.id);
        if (!id.success) {
          sendError(req, res, 400, '用户 ID 不合法');
          return;
        }
        const currentUser = res.locals.currentUser as User;
        if (id.data === currentUser.id) {
          sendError(req, res, 409, '不能删除当前登录账号');
          return;
        }
        if (!(await store.deleteUser(id.data))) {
          sendError(req, res, 404, '用户不存在或已删除');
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
