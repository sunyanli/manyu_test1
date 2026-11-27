// ============================================================
// 新增待办参数校验单元测试 — 覆盖业务规则 R01/R02/R03、非法请求体、
// 边界值（64/2000 临界）、R04（忽略前端传入字段）、R06（描述原文保留）
// ============================================================

import {
  validateCreateTodo,
  ValidatedTodoInput,
} from '../../src/todo/todo.validator';
import { ERROR_CODE_PARAM_INVALID } from '../../src/common/constants';
import { BizError } from '../../src/common/errors';
import { assertEquals, assertTruthy, test } from '../support/test-utils';
import { assertThrowsAsync } from '../support/test-utils';

function buildName(length: number): string {
  return '名'.repeat(length);
}

// ==================== 正常路径 ====================

test('should_trimName_andKeepDescription_when_validRequest', async () => {
  // Arrange
  const body = { name: '  周三前输出评审材料  ', description: '包含竞品对比与预算测算' };

  // Act
  const input: ValidatedTodoInput = validateCreateTodo(body);

  // Assert
  assertEquals(input.name, '周三前输出评审材料', 'name 应 trim 后存储');
  assertEquals(input.description, '包含竞品对比与预算测算', 'description 应按原文保留');
});

test('should_defaultEmptyDescription_when_descriptionMissing', async () => {
  // Arrange
  const body = { name: '整理会议纪要' };

  // Act
  const input = validateCreateTodo(body);

  // Assert
  assertEquals(input.description, '', 'description 缺省应为空串');
});

test('should_keepDescriptionAsIs_when_descriptionHasSpaces', async () => {
  // Arrange
  const body = { name: '整理会议纪要', description: '  保留原文空格  ' };

  // Act
  const input = validateCreateTodo(body);

  // Assert
  assertEquals(input.description, '  保留原文空格  ', 'description 按 R06 原文存储，不做改写');
});

test('should_acceptName_when_lengthEqualsBoundary64', async () => {
  // Arrange
  const body = { name: buildName(64) };

  // Act
  const input = validateCreateTodo(body);

  // Assert
  assertEquals(input.name.length, 64, 'name 恰为 64 字符属合法边界');
});

test('should_acceptDescription_when_lengthEqualsBoundary2000', async () => {
  // Arrange
  const body = { name: '合法名称', description: '述'.repeat(2000) };

  // Act
  const input = validateCreateTodo(body);

  // Assert
  assertEquals(input.description.length, 2000, 'description 恰为 2000 字符属合法边界');
});

test('should_ignoreExtraFields_when_bodyCarriesCreatorId', async () => {
  // Arrange
  const body = { name: '合法名称', creatorId: 'attacker-id', gmtCreate: 'fake' };

  // Act
  const input = validateCreateTodo(body);

  // Assert
  assertEquals(input, { name: '合法名称', description: '' }, '仅输出白名单字段，忽略前端伪造的 creatorId 等');
});

// ==================== R01：名称非空 ====================

test('should_rejectTodo001_when_nameBlank', async () => {
  // Act & Assert
  const err = await assertThrowsAsync(
    () => Promise.resolve(validateCreateTodo({ name: '   ' })),
    'name 纯空白应被拒绝',
  );
  assertTruthy(err instanceof BizError, '应抛出 BizError');
  assertEquals((err as BizError).code, ERROR_CODE_PARAM_INVALID, '错误码应为 TODO_001');
  assertEquals((err as BizError).message, '事项名称不能为空', '提示语应符合 R01');
});

test('should_rejectTodo001_when_nameMissing', async () => {
  // Act & Assert
  const err = await assertThrowsAsync(
    () => Promise.resolve(validateCreateTodo({})),
    'name 缺失应被拒绝',
  );
  assertEquals((err as BizError).message, '事项名称不能为空', '提示语应符合 R01');
});

test('should_rejectTodo001_when_nameNotString', async () => {
  // Act & Assert
  const err = await assertThrowsAsync(
    () => Promise.resolve(validateCreateTodo({ name: 123 })),
    'name 非字符串应被拒绝',
  );
  assertEquals((err as BizError).message, '事项名称不能为空', '非字符串 name 按为空处理');
});

// ==================== R02：名称长度 ====================

test('should_rejectTodo001_when_nameExceeds64', async () => {
  // Act & Assert
  const err = await assertThrowsAsync(
    () => Promise.resolve(validateCreateTodo({ name: buildName(65) })),
    'name 65 字符应被拒绝',
  );
  assertEquals((err as BizError).message, '事项名称最长 64 字符', '提示语应符合 R02');
});

// ==================== R03：描述长度 ====================

test('should_rejectTodo001_when_descriptionExceeds2000', async () => {
  // Act & Assert
  const err = await assertThrowsAsync(
    () => Promise.resolve(validateCreateTodo({ name: '合法名称', description: '述'.repeat(2001) })),
    'description 2001 字符应被拒绝',
  );
  assertEquals((err as BizError).message, '事项描述最长 2000 字符', '提示语应符合 R03');
});

test('should_rejectTodo001_when_descriptionNotString', async () => {
  // Act & Assert
  const err = await assertThrowsAsync(
    () => Promise.resolve(validateCreateTodo({ name: '合法名称', description: ['a'] })),
    'description 非字符串应被拒绝',
  );
  assertEquals((err as BizError).code, ERROR_CODE_PARAM_INVALID, '类型非法归入 TODO_001');
});

// ==================== 非法请求体 ====================

test('should_rejectTodo001_when_bodyIsNull', async () => {
  // Act & Assert
  const err = await assertThrowsAsync(
    () => Promise.resolve(validateCreateTodo(null)),
    'body 为 null 应被拒绝',
  );
  assertEquals((err as BizError).message, '非法请求体', '空请求体应返回非法请求体提示');
});

test('should_rejectTodo001_when_bodyIsArray', async () => {
  // Act & Assert
  const err = await assertThrowsAsync(
    () => Promise.resolve(validateCreateTodo(['name'])),
    'body 为数组应被拒绝',
  );
  assertEquals((err as BizError).message, '非法请求体', '数组请求体应返回非法请求体提示');
});
