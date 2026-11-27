# ARCHITECTURE.md

> 当前仅含待办事项应用（todo-app）；后续模块按本约定扩展。
> 系分来源：`.agents/20261127-目标_帮助用户记录日常待办事项_核心功能/design.md`

## 模块边界与依赖方向

common <- todo（单向依赖，无循环）

| 模块 | 代码位置 | 职责 | 不得包含 |
|------|----------|------|----------|
| common（公共基础） | `todo-app/src/common` | 配置、常量/错误码、统一出参、BizError、结构化日志、traceId、登录态拦截、功能开关、MySQL 连接池 | 业务逻辑、HTTP 路由、直接 SQL |
| todo（待办事项） | `todo-app/src/todo` | F01 新增待办：参数校验（R01~R03）、创建人注入（R04）、参数化 INSERT 与回查 | 登录态解析、连接池管理 |

## 配置分层

代码默认值 < 环境变量（`TODO_DB_*`、`TODO_APP_PORT`、`TODO_CREATE_ENABLED`、`TODO_GRAYSCALE_TAIL_DIGITS`）。
敏感配置（DB 密码）仅经环境变量注入，禁止写入配置文件。

## 错误处理

- 业务异常统一抛 `BizError`（`code` + `message`），由 Controller 捕获输出统一出参；未捕获异常经全局兜底中间件转换为 TODO_002，traceId 落结构化日志，不向前端泄露堆栈。
- 非法/超大 JSON 请求体（≤64KB 限制）统一转换 TODO_001。
- 统一出参结构：`{code, msg, data}`，code 为 "OK" 或模块错误码。

## 安全约束

- 凭证不得硬编码；日志不得输出堆栈给前端、description 截断输出。
- 所有 `/api/**` 端点必须经登录态拦截（内部网关 SSO 认证后经 `x-user-id` 透传）；仅 `/healthz` 显式放行。
- SQL 全程参数化（`?` 占位符），禁止字符串拼接。
- creator_id 一律服务端注入，不采信前端入参。

## 测试策略

- Service/Validator/FeatureToggle：单元测试 + 仓储桩（`todo-app/tests`，自研轻量断言，无外部测试框架）。
- Repository/启动链路：本地联调用 `sql/init.sql` + 真实 MySQL 验证（单测离线原则，不连库）。
- 运行：`npm test`（失败退出码非 0）。

## AI 编码约束

- 改动前先读本文件与对应模块文档。
- 新增表字段必须带默认值，禁删列、禁改空约束（系分 6.2）。
- 新增错误码需在模块文档错误码表登记。
- 时间字段由数据库默认值维护，应用侧不传时间。
