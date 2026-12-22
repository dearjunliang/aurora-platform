import type { ApiResponse } from '@aurora/shared';
import type { Request, Response } from 'express';

function currentTraceId(req: Request): string {
  return req.id ? String(req.id) : 'untraced';
}

export function sendOk<T>(req: Request, res: Response, data: T, status = 200): void {
  const body: ApiResponse<T> = {
    code: 0,
    message: 'success',
    data,
    traceId: currentTraceId(req),
    timestamp: new Date().toISOString(),
  };
  res.status(status).json(body);
}

export function sendError(req: Request, res: Response, status: number, message: string): void {
  const body: ApiResponse<null> = {
    code: status,
    message,
    data: null,
    traceId: currentTraceId(req),
    timestamp: new Date().toISOString(),
  };
  res.status(status).json(body);
}
