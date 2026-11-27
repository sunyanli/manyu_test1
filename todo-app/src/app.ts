// ============================================================
// Express 应用组装：trace → JSON 解析(≤64KB) → 健康检查白名单 →
// /api/** 登录态拦截 → 灰度开关 → 路由 → 404 → 全局异常兜底
// ============================================================

import express, { Express, NextFunction, Request, Response } from 'express';
import { Pool } from 'mysql2/promise';
import {
  ERROR_CODE_NOT_FOUND,
  ERROR_CODE_PARAM_INVALID,
  ERROR_CODE_SYSTEM_ERROR,
} from './common/constants';
import { BizError } from './common/errors';
import { logger } from './common/logger';
import { fail } from './common/response';
import { getTraceId, traceMiddleware } from './common/trace';
import { requireLogin } from './common/auth-middleware';
import {
  requireTodoCreateEnabled,
  TodoCreateToggleConfig,
} from './common/feature-toggle';
import { AppConfig } from './common/config';
import { createDbPool } from './common/db';
import { MysqlTodoRepository } from './todo/todo.repository';
import { TodoService } from './todo/todo.service';
import { TodoController } from './todo/todo.controller';
import { asyncHandler } from './common/errors';

/** 请求体大小上限（系分 5.1.3.1 异常场景：超大报文攻击防护） */
const REQUEST_BODY_LIMIT = '64kb';

function isBodyParseError(err: unknown): boolean {
  const errType = (err as { type?: string } | undefined)?.type;
  return errType === 'entity.parse.failed' || errType === 'entity.too.large';
}

export function createApp(
  config: AppConfig,
  toggleConfig: TodoCreateToggleConfig,
): { app: Express; pool: Pool } {
  const app = express();
  const pool = createDbPool(config.db);
  const todoController = new TodoController(new TodoService(new MysqlTodoRepository(pool)));

  app.use(traceMiddleware);
  app.use(express.json({ limit: REQUEST_BODY_LIMIT }));

  // 健康检查：非业务路径白名单，免登录态（系分 5.2）
  app.get('/healthz', (_req: Request, res: Response) => {
    res.status(200).json({ code: 'OK', msg: 'SUCCESS', data: { status: 'UP' } });
  });

  // /api/** 全局登录态拦截（TODO_003）
  app.use('/api', requireLogin);

  // W01 新增待办事项：灰度/应急开关 + 控制器
  app.post(
    '/api/todos',
    requireTodoCreateEnabled(toggleConfig),
    asyncHandler((req: Request, res: Response) => todoController.create(req, res)),
  );

  // 404：未匹配接口
  app.use((_req: Request, res: Response) => {
    res.status(200).json(fail(ERROR_CODE_NOT_FOUND, '接口不存在'));
  });

  // 全局异常兜底：TODO_001(非法请求体) / BizError 原样输出 / 其余 TODO_002
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    if (res.headersSent) {
      return;
    }
    const traceId = getTraceId(res);
    if (isBodyParseError(err)) {
      logger.warn('http.request', { traceId, errorCode: ERROR_CODE_PARAM_INVALID, path: req.path });
      res.status(200).json(fail(ERROR_CODE_PARAM_INVALID, '非法请求体'));
      return;
    }
    if (err instanceof BizError) {
      logger.warn('http.request', { traceId, errorCode: err.code, path: req.path });
      res.status(200).json(fail(err.code, err.message));
      return;
    }
    logger.error('http.request', {
      traceId,
      errorCode: ERROR_CODE_SYSTEM_ERROR,
      path: req.path,
      errorMessage: err instanceof Error ? err.message : String(err),
      errorStack: err instanceof Error ? err.stack : undefined,
    });
    res.status(200).json(fail(ERROR_CODE_SYSTEM_ERROR, '系统繁忙，请稍后重试'));
  });

  return { app, pool };
}
