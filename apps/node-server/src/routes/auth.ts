import { Router } from 'express';
import { z } from 'zod';
import type { User } from '@aurora/shared';
import {
  clearSessionCookie,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  setSessionCookie,
} from '../auth/cookies.js';
import { createSessionToken, hashSessionToken, verifyPassword } from '../auth/password.js';
import { sendError, sendOk } from '../http/respond.js';
import { requireAuth } from '../middleware/auth.js';
import type { UserStore } from '../repository/user-store.js';

const loginSchema = z
  .object({
    username: z.string().trim().min(1, '请输入登录名').max(32, '登录名过长'),
    password: z.string().min(1, '请输入密码').max(128, '密码过长'),
  })
  .strict();

export function createAuthRouter(store: UserStore): Router {
  const router = Router();

  router.post('/login', async (req, res) => {
    const input = loginSchema.safeParse(req.body);
    if (!input.success) {
      sendError(req, res, 400, input.error.issues[0]?.message || '登录参数不合法');
      return;
    }
    const record = await store.findByUsername(input.data.username);
    const valid =
      record && record.user.status === 'ENABLED'
        ? await verifyPassword(input.data.password, record.passwordHash)
        : false;
    if (!record || !valid) {
      sendError(req, res, 401, '登录名或密码错误');
      return;
    }

    const token = createSessionToken();
    const tokenHash = hashSessionToken(token);
    const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
    await store.createSession(record.user.id, tokenHash, expiresAt);
    setSessionCookie(res, token, expiresAt);
    sendOk(req, res, { user: record.user, expiresAt: expiresAt.toISOString() });
  });

  router.get('/me', requireAuth, (req, res) => {
    const user = res.locals.currentUser as User;
    const expiresAt = res.locals.sessionExpiresAt as Date;
    sendOk(req, res, { user, expiresAt: expiresAt.toISOString() });
  });

  router.post('/logout', async (req, res) => {
    const token = req.cookies?.[SESSION_COOKIE] as string | undefined;
    if (token) await store.deleteSession(hashSessionToken(token));
    clearSessionCookie(res);
    sendOk(req, res, { loggedOut: true });
  });

  return router;
}
