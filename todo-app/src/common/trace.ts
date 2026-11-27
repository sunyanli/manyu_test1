// ============================================================
// traceId 中间件：每请求生成唯一 traceId，写入响应头与 res.locals，
// 供链路日志贯穿（系分 6.5）
// ============================================================

import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';

export const TRACE_ID_HEADER = 'x-trace-id';

export function traceMiddleware(req: Request, res: Response, next: NextFunction): void {
  const traceId = randomUUID();
  res.locals.traceId = traceId;
  res.setHeader(TRACE_ID_HEADER, traceId);
  next();
}

export function getTraceId(res: Response): string {
  const traceId = res.locals.traceId;
  return typeof traceId === 'string' ? traceId : '';
}
