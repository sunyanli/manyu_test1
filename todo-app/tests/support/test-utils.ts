// ============================================================
// 轻量测试工具集：注册 + 断言 + 汇总执行（对齐仓库"无测试框架"惯例，
// 满足规约 AAA 三段式、断言自校验、失败退出码非 0）
// ============================================================

export type TestCase = {
  name: string;
  fn: () => void | Promise<void>;
};

const registeredCases: TestCase[] = [];

/** 注册一个测试用例（模块加载期调用） */
export function test(name: string, fn: () => void | Promise<void>): void {
  registeredCases.push({ name, fn });
}

/** 深比较断言（JSON 序列化比对，失败即抛出） */
export function assertEquals(actual: unknown, expected: unknown, message: string): void {
  const actualJson = JSON.stringify(actual);
  const expectedJson = JSON.stringify(expected);
  if (actualJson !== expectedJson) {
    throw new Error(`${message}：期望=${expectedJson}，实际=${actualJson}`);
  }
}

/** 真值断言 */
export function assertTruthy(value: unknown, message: string): void {
  if (!value) {
    throw new Error(`${message}：断言值为 ${String(value)}`);
  }
}

/** 假值断言 */
export function assertFalsy(value: unknown, message: string): void {
  if (value) {
    throw new Error(`${message}：断言值为 ${String(value)}`);
  }
}

/** 断言异步函数抛出 Error 并返回该异常供进一步校验 */
export async function assertThrowsAsync(
  fn: () => Promise<unknown>,
  message: string,
): Promise<Error> {
  try {
    await fn();
  } catch (err) {
    assertTruthy(err instanceof Error, `${message}：抛出的不是 Error 类型`);
    return err as Error;
  }
  throw new Error(`${message}：预期抛出异常，但未抛出`);
}

/** 顺序执行全部已注册用例，输出汇总；存在失败时以非 0 退出 */
export async function runAllRegisteredTests(): Promise<void> {
  let failedCount = 0;
  for (const testCase of registeredCases) {
    try {
      await testCase.fn();
      console.log(`[PASS] ${testCase.name}`);
    } catch (err) {
      failedCount += 1;
      console.log(`[FAIL] ${testCase.name}: ${(err as Error).message}`);
    }
  }
  console.log(`\n测试汇总: ${registeredCases.length - failedCount}/${registeredCases.length} 通过`);
  if (failedCount > 0) {
    process.exit(1);
  }
}
