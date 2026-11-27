// ============================================================
// 待办控制器：W01 新增待办事项 POST /api/todos（对应系分 5.1.2）
// 链路：参数校验 → 登录态取创建人 → Service 创建 → 统一出参/埋点日志
// ============================================================

import { Request, Response } from 'express';
import { ERROR_CODE_SYSTEM_ERROR } from '../common/constants';
import { BizError } from '../common/errors';
import { logger } from '../common/logger';
import { getLoginUserId } from '../common/auth-middleware';
import { getTraceId } from '../common/trace';
import { fail, ok } from '../common/response';
import { TodoDTO } from './todo.types';
import { TodoService } from './todo.service';
import { validateCreateTodo } from './todo.validator';

export class TodoController {
  constructor(private readonly todoService: TodoService) {}

  async create(req: Request, res: Response): Promise<void> {
    const traceId = getTraceId(res);
    const startedAtMs = Date.now();
    try {
      const input = validateCreateTodo(req.body);
      const creatorId = getLoginUserId(res);
      const dto: TodoDTO = await this.todoService.createTodo(input, creatorId);

      // 创建链路埋点：todo.create 成功（系分 7.1）
      logger.info('todo.create', {
        traceId,
        result: 'success',
        todoId: dto.id,
        costMs: Date.now() - startedAtMs,
      });
      res.status(200).json(ok(dto));
    } catch (err) {
      if (err instanceof BizError) {
        logger.warn('todo.create', {
          traceId,
          result: 'failure',
          errorCode: err.code,
          costMs: Date.now() - startedAtMs,
        });
        res.status(200).json(fail(err.code, err.message));
        return;
      }
      // 系统异常交由全局兜底：TODO_002 + traceId 落日志（写库失败不自动重试）
      logger.error('todo.create', {
        traceId,
        result: 'failure',
        errorCode: ERROR_CODE_SYSTEM_ERROR,
        errorMessage: err instanceof Error ? err.message : String(err),
        errorStack: err instanceof Error ? err.stack : undefined,
        costMs: Date.now() - startedAtMs,
      });
      throw err;
    }
  }
}
