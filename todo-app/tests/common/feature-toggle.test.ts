// ============================================================
// 灰度/应急开关单元测试 — 覆盖应急关闭、尾号灰度、解析健壮性
// ============================================================

import {
  parseTodoCreateToggleConfig,
  isUserAllowed,
} from '../../src/common/feature-toggle';
import { assertEquals, assertFalsy, assertTruthy, test } from '../support/test-utils';

// ==================== parseTodoCreateToggleConfig 测试 ====================

test('should_enabledByDefault_when_envMissing', () => {
  // Arrange
  const rawEnabled = undefined;
  const rawTailDigits = undefined;

  // Act
  const config = parseTodoCreateToggleConfig(rawEnabled, rawTailDigits);

  // Assert
  assertEquals(config.enabled, true, '未配置时功能默认放开');
  assertEquals(config.tailDigits.size, 0, '未配置灰度尾号时为空集（全量放开）');
});

test('should_disabled_when_emergencySwitchOff', () => {
  // Arrange
  const rawEnabled = 'false';

  // Act
  const config = parseTodoCreateToggleConfig(rawEnabled, undefined);

  // Assert
  assertEquals(config.enabled, false, '应急开关置 false 后功能关闭');
});

test('should_parseTailDigits_when_configured', () => {
  // Arrange
  const rawTailDigits = '0,1, 2, x,';

  // Act
  const config = parseTodoCreateToggleConfig('true', rawTailDigits);

  // Assert
  assertEquals(
    Array.from(config.tailDigits).sort(),
    [0, 1, 2],
    '尾号列表应解析出合法数字并忽略非法片段',
  );
});

// ==================== isUserAllowed 测试 ====================

test('should_allowAllUsers_when_noTailDigitsConfigured', () => {
  // Arrange
  const config = parseTodoCreateToggleConfig('true', undefined);

  // Act & Assert
  assertTruthy(isUserAllowed(config, '012345'), '未配置灰度时任意登录用户应放行');
});

test('should_rejectAnyUser_when_emergencySwitchOff', () => {
  // Arrange
  const config = parseTodoCreateToggleConfig('false', undefined);

  // Act & Assert
  assertFalsy(isUserAllowed(config, '012345'), '应急关闭时应拒绝所有用户');
});

test('should_allowUser_when_tailDigitHit', () => {
  // Arrange
  const config = parseTodoCreateToggleConfig('true', '1,3,5');

  // Act & Assert
  assertTruthy(isUserAllowed(config, '10001'), '工号尾号 1 命中灰度白名单应放行');
});

test('should_rejectUser_when_tailDigitMiss', () => {
  // Arrange
  const config = parseTodoCreateToggleConfig('true', '1,3,5');

  // Act & Assert
  assertFalsy(isUserAllowed(config, '012342'), '工号尾号 2 未命中灰度白名单应拒绝');
});

test('should_rejectUser_when_tailNotDigit_underRestrictedMode', () => {
  // Arrange
  const config = parseTodoCreateToggleConfig('true', '1,3,5');

  // Act & Assert
  assertFalsy(
    isUserAllowed(config, 'user-a'),
    '灰度模式下工号尾字符非数字应拒绝',
  );
});
