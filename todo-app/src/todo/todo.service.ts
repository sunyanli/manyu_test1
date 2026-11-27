// ============================================================
// 待办服务：S01 createTodo（对应系分 4.3 / 5.1.3.1）
// - R04 creator_id 由登录态解析后显式传入，服务端强制注入
// - Service 层复核参数规则（Controller 已前置校验，防绕过）
// - R05 允许同名重复创建，不做唯一性校验
// ============================================================

import { ERROR_CODE_UNAUTHORIZED } from '../common/constants';
import { BizError } from '../common/errors';
import { TodoRepository } from './todo.repository';
import {
  CreateTodoCommand,
  TodoDTO,
} from './todo.types';
import { validateCreateTodo, ValidatedTodoInput } from './todo.validator';

export class TodoService {
  constructor(private readonly repository: TodoRepository) {}

  async createTodo(command: CreateTodoCommand, creatorId: string): Promise<TodoDTO> {
    // R04：无登录态直接拒绝，不触达仓储
    const trimmedCreatorId = creatorId.trim();
    if (trimmedCreatorId === '') {
      throw new BizError(ERROR_CODE_UNAUTHORIZED, '未登录或登录态失效');
    }

    // Service 层复核（R01~R03），校验失败不触达仓储
    const validated: ValidatedTodoInput = validateCreateTodo(command);

    return this.repository.insertAndGet(validated, trimmedCreatorId);
  }
}
