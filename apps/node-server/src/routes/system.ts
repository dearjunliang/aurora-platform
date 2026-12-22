import { Router } from 'express';
import { sendOk } from '../http/respond.js';

export function createSystemRouter(): Router {
  const router = Router();

  router.get('/health', (req, res) => {
    sendOk(req, res, {
      status: 'UP',
      service: '@aurora/node-server',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  router.get('/info', (req, res) => {
    sendOk(req, res, {
      service: '@aurora/node-server',
      version: '1.0.0',
      framework: 'Express 5',
      runtime: process.version,
      capabilities: [
        'users',
        'authentication',
        'rbac',
        'menus',
        'roles',
        'notifications',
        'health-check',
        'request-tracing',
      ],
    });
  });

  return router;
}
