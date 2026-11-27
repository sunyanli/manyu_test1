// ============================================================
// 待办服务单元测试 — 覆盖 S01 createTodo：
// 正常路径、creator 注入（R04）、Service 层复核（R01~R03）、
// 未登录拒绝、仓储异常透传（TODO_002 映射由全局兜底完成）
// ============================================================

import { TodoService } from '../../src/todo/todo.service';
import {
  TodoRepository,
  ValidatedTodoInput,
} from '../../src/todo/todo.repository';
import { TodoDTO } from '../../src/todo/todo.types';
import { ERROR_CODE_PARAM_INVALID, ERROR_CODE_UNAUTHORIZED } from '../../src/common/constants';
import { BizError } from '../../src/common/errors';
import { assertEquals, assertTruthy, test } from '../support/test-utils';
import { assertThrowsAsync } from '../support/test-utils';

/** 仓储桩：记录调用入参，支持预设返回与异常 */
class StubTodoRepository implements TodoRepository {
  readonly calls: Array<{ input: ValidatedTodoInput; creatorId: string }> = [];
  private readonly stubResult: TodoDTO;
  private readonly stubError: Error | undefined;

  constructor(stubResult?: TodoDTO, stubError?: Error) {
    this.stubResult =
      stubResult ?? {
        id: 10001,
        name: '周三前输出评审材料',
        description: '包含竞品对比与预算测算',
        creatorId: '012345',
        gmtCreate: '2026-11-27T02:30:00.000Z',
      };
    this.stubError = stubError;
  }

  async insertAndGet(input: ValidatedTodoInput, creatorId: string): Promise<TodoDTO> {
    this.calls.push({ input, creatorId });
    if (this.stubError) {
      throw this.stubError;
    }
    return { ...this.stubResult, name: input.name, description: input.description, creatorId };
  }
}

function buildCommand(overrides?: Partial<ValidatedTodoInput>): ValidatedTodoInput {
  return { name: '周三前输出评审材料', description: '包含竞品对比与预算测算', ...overrides };
}

// ==================== 正常路径 ====================

test('should_createTodo_when_validRequest', async () => {
  // Arrange
  const repository = new StubTodoRepository();
  const service = new TodoService(repository);

  // Act
  const dto = await service.createTodo(buildCommand(), '012345');

  // Assert
  assertEquals(dto.id, 10001, '应返回仓储回填的待办 ID');
  assertEquals(dto.creatorId, '012345', 'DTO 创建人应为登录态注入值');
  assertEquals(repository.calls.length, 1, '仓储应恰好被调用一次');
  assertEquals(
    repository.calls[0],
    { input: buildCommand(), creatorId: '012345' },
    '仓储调用入参应与命令及登录态一致',
  );
});

test('should_trimName_when_serviceReviewsCommand', async () => {
  // Arrange
  const repository = new StubTodoRepository();
  const service = new TodoService(repository);

  // Act
  await service.createTodo({ name: '  带空格的名称  ', description: '' }, '012345');

  // Assert
  assertEquals(repository.calls[0].input.name, '带空格的名称', 'Service 复核应完成 name trim');
});

// ==================== R04：creator 注入与登录态 ====================

test('should_throwTodo003_when_creatorIdEmpty', async () => {
  // Arrange
  const repository = new StubTodoRepository();
  const service = new TodoService(repository);

  // Act & Assert
  const err = await assertThrowsAsync(
    () => service.createTodo(buildCommand(), '   '),
    'creatorId 为空应拒绝创建',
  );
  assertEquals((err as BizError).code, ERROR_CODE_UNAUTHORIZED, '无登录态应返回 TODO_003');
  assertEquals(repository.calls.length, 0, '未登录时不得触达仓储');
});

// ==================== R01~R03：Service 层复核 ====================

test('should_rejectTodo001_when_serviceReviewFindsBlankName', async () => {
  // Arrange
  const repository = new StubTodoRepository();
  const service = new TodoService(repository);

  // Act & Assert
  const err = await assertThrowsAsync(
    () => service.createTodo({ name: '   ', description: '' }, '012345'),
    'Service 复核应拦截空名称',
  );
  assertEquals((err as BizError).code, ERROR_CODE_PARAM_INVALID, '复核失败应返回 TODO_001');
  assertEquals(repository.calls.length, 0, '校验失败时不得触达仓储');
});

test('should_rejectTodo001_when_serviceReviewFindsLongName', async () => {
  // Arrange
  const repository = new StubTodoRepository();
  const service = new TodoService(repository);

  // Act & Assert
  const err = await assertThrowsAsync(
    () => service.createTodo({ name: '名'.repeat(65), description: '' }, '012345'),
    'Service 复核应拦截超长名称',
  );
  assertEquals((err as BizError).message, '事项名称最长 64 字符', '复核提示语应符合 R02');
});

// ==================== 异常路径：仓储异常透传 ====================

test('should_propagateRepositoryError_when_dbWriteFails', async () => {
  // Arrange
  const repository = new StubTodoRepository(undefined, new Error('connect timeout'));
  const service = new TodoService(repository);

  // Act & Assert
  const err = await assertThrowsAsync(
    () => service.createTodo(buildCommand(), '012345'),
    '仓储异常应向上透传',
  );
  assertEquals((err as Error).message, 'connect timeout', '应保留原始异常信息供全局兜底记录');
  assertTruthy(!(err instanceof BizError), '系统异常不应伪装成业务异常');
});
