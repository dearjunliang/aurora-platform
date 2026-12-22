import { randomUUID } from 'node:crypto';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { logger } from './logger.js';
import { errorHandler } from './middleware/error-handler.js';
import { sendError } from './http/respond.js';
import { InMemoryNotificationRepository } from './repository/notification-repository.js';
import { MemoryUserStore } from './repository/memory-user-store.js';
import { MemoryRbacStore } from './rbac/memory-rbac-store.js';
import type { RbacStore } from './rbac/rbac-store.js';
import type { UserStore } from './repository/user-store.js';
import { createAuthRouter } from './routes/auth.js';
import { createUserRouter } from './routes/users.js';
import { createMenuRouter } from './routes/menus.js';
import { createRoleRouter } from './routes/roles.js';
import { createNotificationRouter } from './routes/notifications.js';
import { createSystemRouter } from './routes/system.js';

export interface AppOptions {
  repository?: InMemoryNotificationRepository;
  userStore?: UserStore;
  rbacStore?: RbacStore;
}

function allowedOrigins(): string[] {
  return (
    process.env.CORS_ALLOWED_ORIGINS ||
    'http://localhost:5173,http://localhost:5174,http://localhost:4173,http://localhost:4174'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function createApp(options: AppOptions = {}): Express {
  const repository = options.repository ?? new InMemoryNotificationRepository();
  const userStore = options.userStore ?? new MemoryUserStore();
  const rbacStore = options.rbacStore ?? new MemoryRbacStore();
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: allowedOrigins(),
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    }),
  );
  app.use(
    pinoHttp({
      logger,
      redact: {
        paths: ['req.headers.authorization', 'req.headers.cookie', 'res.headers.set-cookie'],
        censor: '[redacted]',
      },
      genReqId: (req, res) => {
        const incoming = req.headers['x-request-id'];
        const id =
          typeof incoming === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(incoming)
            ? incoming
            : randomUUID();
        res.setHeader('X-Request-Id', id);
        return id;
      },
    }),
  );
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.locals.userStore = userStore;
  app.locals.rbacStore = rbacStore;

  app.use('/api/node/v1/auth', createAuthRouter(userStore));
  app.use('/api/node/v1/users', createUserRouter(userStore, rbacStore));
  app.use('/api/node/v1/menus', createMenuRouter(rbacStore));
  app.use('/api/node/v1/roles', createRoleRouter(rbacStore, userStore));

  app.use('/api/node/v1/system', createSystemRouter());
  app.use('/api/node/v1/notifications', createNotificationRouter(repository));

  app.use((req, res) => sendError(req, res, 404, '接口不存在'));
  app.use(errorHandler);
  return app;
}
