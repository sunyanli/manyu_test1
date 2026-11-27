// ============================================================
// 登录态校验中间件：复用内部统一登录（SSO），由内部网关认证后将
// 用户标识透传至 x-user-id 请求头；服务端不解析/不自实现账号体系。
// 未携带或为空 → TODO_003（系分 6.4.2.3：/api/** 全局拦截）
// ============================================================

import { NextFunction, Request, Response } from 'express';
import { ERROR_CODE_UNAUTHORIZED, USER_ID_HEADER } from './constants';
import { fail } from './response';
import { getTraceId } from './trace';
import { logger } from './logger';

export function getLoginUserId(res: Response): string {
  const userId = res.locals.userId;
  return typeof userId === 'string' ? userId : '';
}

export function requireLogin(req: Request, res: Response, next: NextFunction): void {
  const rawUserId = req.header(USER_ID_HEADER);
  const userId = rawUserId === undefined ? '' : rawUserId.trim();
  if (userId === '') {
    logger.warn('auth.check', {
      traceId: getTraceId(res),
      errorCode: ERROR_CODE_UNAUTHORIZED,
      path: req.path,
    });
    res.status(200).json(fail(ERROR_CODE_UNAUTHORIZED, '未登录或登录态失效'));
    return;
  }
  res.locals.userId = userId;
  next();
}
