// ============================================================
// 测试入口：加载全部用例后统一执行（npm test）
// ============================================================

import { runAllRegisteredTests } from './support/test-utils';

// 逐个引入以触发用例注册（保持用例执行顺序稳定）
import './common/feature-toggle.test';
import './todo/todo.validator.test';
import './todo/todo.service.test';

runAllRegisteredTests().catch((err) => {
  console.log(`[FATAL] 测试执行器异常: ${(err as Error).message}`);
  process.exit(1);
});
