import type { NextFunction, Request, Response } from 'express';
import type { User } from '@aurora/shared';
import { SESSION_COOKIE } from '../auth/cookies.js';
import { hashSessionToken } from '../auth/password.js';
import { sendError } from '../http/respond.js';
import type { UserStore } from '../repository/user-store.js';
import type { RbacStore } from '../rbac/rbac-store.js';

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.cookies?.[SESSION_COOKIE] as string | undefined;
    if (!token) {
      sendError(req, res, 401, '请先登录');
      return;
    }
    const store = req.app.locals.userStore as UserStore;
    const session = await store.findSession(hashSessionToken(token));
    if (!session) {
      sendError(req, res, 401, '登录状态已失效，请重新登录');
      return;
    }
    res.locals.currentUser = session.user;
    res.locals.sessionExpiresAt = session.expiresAt;
    next();
  } catch (error) {
    next(error);
  }
}

export function requirePermission(rbacStore: RbacStore, permission: string) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const user = res.locals.currentUser as User | undefined;
    if (!user) {
      sendError(req, res, 401, '请先登录');
      return;
    }
    if (user.role === 'ADMIN') {
      next();
      return;
    }
    try {
      const navigation = await rbacStore.getNavigation(user.role);
      if (!navigation.permissions.includes(permission)) {
        sendError(req, res, 403, `缺少按钮权限：${permission}`);
        return;
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const user = res.locals.currentUser as User | undefined;
  if (user?.role !== 'ADMIN') {
    sendError(req, res, 403, '仅管理员可以执行此操作');
    return;
  }
  next();
}
