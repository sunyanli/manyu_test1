// ============================================================
// 业务异常 + 异步路由包装（Express 4 不捕获 async 异常，统一转发 next）
// ============================================================

import { NextFunction, Request, Response } from 'express';

/** 业务异常：携带模块错误码，全局兜底中间件按 code 输出统一出参 */
export class BizError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'BizError';
    this.code = code;
  }
}

type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => Promise<unknown>;

/** 包装 async 处理器，异常统一交给全局错误兜底中间件 */
export function asyncHandler(handler: AsyncRequestHandler) {
  return (req: Request, res: Response, next: NextFunction): void => {
    handler(req, res, next).catch(next);
  };
}
