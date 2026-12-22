import { Router } from 'express';
import { z } from 'zod';
import { sendError, sendOk } from '../http/respond.js';
import type { InMemoryNotificationRepository } from '../repository/notification-repository.js';

const createNotificationSchema = z
  .object({
    title: z.string().trim().min(1, '请输入通知标题').max(60, '通知标题不能超过 60 个字符'),
    content: z.string().trim().min(1, '请输入通知内容').max(500, '通知内容不能超过 500 个字符'),
    level: z.enum(['info', 'success', 'warning']).optional(),
  })
  .strict();

const listQuerySchema = z
  .object({
    read: z.enum(['true', 'false']).optional(),
  })
  .strict();

export function createNotificationRouter(repository: InMemoryNotificationRepository): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const query = listQuerySchema.safeParse(req.query);
    if (!query.success) {
      sendError(req, res, 400, 'read 查询参数只支持 true 或 false');
      return;
    }
    const read = query.data.read === undefined ? undefined : query.data.read === 'true';
    sendOk(req, res, repository.list(read));
  });

  router.post('/', (req, res) => {
    const input = createNotificationSchema.safeParse(req.body);
    if (!input.success) {
      sendError(req, res, 400, input.error.issues[0]?.message || '通知参数不合法');
      return;
    }
    sendOk(req, res, repository.create(input.data), 201);
  });

  router.patch('/:id/read', (req, res) => {
    const notification = repository.markRead(req.params.id);
    if (!notification) {
      sendError(req, res, 404, '通知不存在');
      return;
    }
    sendOk(req, res, notification);
  });

  return router;
}
