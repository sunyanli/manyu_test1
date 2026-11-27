// ============================================================
// 新增待办参数校验：业务规则 R01/R02/R03（系分 5.1.3.1）
// Controller 入口前置校验 + Service 层复核共用本实现
// ============================================================

import { ERROR_CODE_PARAM_INVALID, TODO_DESC_MAX_LEN, TODO_NAME_MAX_LEN } from '../common/constants';
import { BizError } from '../common/errors';
import { CreateTodoCommand } from './todo.types';

export interface ValidatedTodoInput {
  name: string;
  description: string;
}

/**
 * 校验并规范化新增待办请求体：
 * - R01 name trim 后非空，否则 TODO_001「事项名称不能为空」
 * - R02 name 长度 ≤ 64，否则 TODO_001「事项名称最长 64 字符」
 * - R03 description ≤ 2000 且缺省空串；类型非法归入 TODO_001
 * - R06 name 按规约 trim 存储，description 按用户原文保留
 */
export function validateCreateTodo(body: unknown): ValidatedTodoInput {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new BizError(ERROR_CODE_PARAM_INVALID, '非法请求体');
  }
  const raw = body as Record<string, unknown>;

  // R01/R02：名称 trim 后非空且 ≤ 64
  const rawName = raw['name'];
  if (typeof rawName !== 'string') {
    throw new BizError(ERROR_CODE_PARAM_INVALID, '事项名称不能为空');
  }
  const name = rawName.trim();
  if (name.length === 0) {
    throw new BizError(ERROR_CODE_PARAM_INVALID, '事项名称不能为空');
  }
  if (name.length > TODO_NAME_MAX_LEN) {
    throw new BizError(ERROR_CODE_PARAM_INVALID, '事项名称最长 64 字符');
  }

  // R03：描述选填、缺省空串、≤ 2000，原文保留
  let description = '';
  const rawDescription = raw['description'];
  if (rawDescription !== undefined && rawDescription !== null) {
    if (typeof rawDescription !== 'string') {
      throw new BizError(ERROR_CODE_PARAM_INVALID, '非法请求体');
    }
    if (rawDescription.length > TODO_DESC_MAX_LEN) {
      throw new BizError(ERROR_CODE_PARAM_INVALID, '事项描述最长 2000 字符');
    }
    description = rawDescription;
  }

  // 仅输出白名单字段；creatorId 等一律不采信前端（R04）
  const command: CreateTodoCommand = { name, description };
  return command;
}
