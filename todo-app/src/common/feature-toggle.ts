// ============================================================
// 新增待办功能开关：应急开关（一键关闭，秒级生效）+ 用户级灰度
// （工号尾号白名单，空集 = 全量放开）（系分 7.2 / 7.3）
// ============================================================

import { ERROR_CODE_FEATURE_DISABLED } from './constants';
import { getLoginUserId } from './auth-middleware';
import { fail } from './response';
import { NextFunction, Request, Response } from 'express';
import { getTraceId } from './trace';
import { logger } from './logger';

export interface TodoCreateToggleConfig {
  /** 功能总开关：false = 应急关闭，拒绝所有用户 */
  enabled: boolean;
  /** 灰度工号尾号白名单；空集 = 全量放开 */
  tailDigits: Set<number>;
}

export function parseTodoCreateToggleConfig(
  rawEnabled: string | undefined,
  rawTailDigits: string | undefined,
): TodoCreateToggleConfig {
  const enabled = rawEnabled === undefined || rawEnabled.trim() !== 'false';
  const tailDigits = new Set<number>();
  if (rawTailDigits !== undefined) {
    for (const fragment of rawTailDigits.split(',')) {
      const trimmed = fragment.trim();
      // 跳过空片段，避免 Number('') === 0 误将空配置当作尾号 0
      if (trimmed === '') {
        continue;
      }
      const digit = Number(trimmed);
      if (Number.isInteger(digit) && digit >= 0 && digit <= 9) {
        tailDigits.add(digit);
      }
    }
  }
  return { enabled, tailDigits };
}

export function isUserAllowed(config: TodoCreateToggleConfig, userId: string): boolean {
  if (!config.enabled) {
    return false;
  }
  if (config.tailDigits.size === 0) {
    return true;
  }
  const lastChar = userId.charAt(userId.length - 1);
  const lastDigit = Number(lastChar);
  return Number.isInteger(lastDigit) && config.tailDigits.has(lastDigit);
}

/** 路由级中间件：灰度未命中/应急关闭时返回 TODO_004 */
export function requireTodoCreateEnabled(config: TodoCreateToggleConfig) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const userId = getLoginUserId(res);
    if (isUserAllowed(config, userId)) {
      next();
      return;
    }
    logger.warn('todo.create', {
      traceId: getTraceId(res),
      errorCode: ERROR_CODE_FEATURE_DISABLED,
      result: 'rejected_by_toggle',
    });
    res.status(200).json(fail(ERROR_CODE_FEATURE_DISABLED, '功能未开放，请稍后再试'));
  };
}
