# common 公共基础模块

## 职责

横切能力层：配置读取、常量与错误码、统一出参、业务异常、结构化日志、traceId、登录态校验、新增待办功能开关（应急 + 尾号灰度）、MySQL 连接池封装。不含业务逻辑。

## 关键类

| 类/函数 | 职责 |
|---------|------|
| loadConfig | 环境变量 → AppConfig（DB/端口/超时，含安全默认值） |
| BizError / asyncHandler | 业务异常载体；async 路由异常统一转发 next |
| ok / fail | 统一出参 `{code, msg, data}` 构造 |
| logger | 单行 JSON 结构化日志，文本字段截断（≤200 字符） |
| traceMiddleware / getTraceId | 每请求生成 traceId，写响应头 `x-trace-id` |
| requireLogin | `/api/**` 登录态拦截：取网关透传头 `x-user-id`，缺失返回 TODO_003 |
| parseTodoCreateToggleConfig / isUserAllowed / requireTodoCreateEnabled | 应急开关（`TODO_CREATE_ENABLED=false` 全量关闭）+ 工号尾号灰度（`TODO_GRAYSCALE_TAIL_DIGITS`，空集=全量），未命中返回 TODO_004 |
| createDbPool | mysql2 连接池（参数化 SQL 基座，连接获取超时上限） |

## 依赖

- 向下依赖：MySQL（仅 db.ts）
- 被依赖方：todo 模块、应用组装层（app.ts / index.ts）
- 不得依赖：todo 模块

## 测试

`tests/common/feature-toggle.test.ts`（8 用例：默认放开、应急关闭、尾号解析健壮性、命中/未命中/非数字尾号）。合计全应用单测 28 个（validator 14 + service 6 + toggle 8）。
