import type { ErrorRequestHandler } from 'express';
import { sendError } from '../http/respond.js';

export const errorHandler: ErrorRequestHandler = (error: unknown, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof SyntaxError && 'status' in error && error.status === 400) {
    sendError(req, res, 400, '请求体不是合法的 JSON');
    return;
  }

  req.log.error({ err: error }, 'Unhandled API error');
  sendError(req, res, 500, 'Node 服务暂时不可用，请稍后重试');
};
