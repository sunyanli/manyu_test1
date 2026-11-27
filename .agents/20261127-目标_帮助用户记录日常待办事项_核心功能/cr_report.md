# Code Review Report

> **Change** todo-app 新增待办事项（F01 最小闭环） · **分支** task/DEV-f025f710-… / **Commit** 68eedde · **日期** 2026-11-27 · **审查者** AI
>
> **AI**：等级 **P0 / P1 / P2**；G/S 以 checklist 行内定义为准；Bug 模式按 `bug-pattern-checklist.md` 表头映射（Blocker→P0、Major→P1、Info→P2）。已先运行 `scan-all-rules.sh`（输出：`No findings. 52/222 rules scanned`，脚本面向 Java 源码，对本次 TS 变更无程序化命中），再由 LLM 按 ID 逐条补扫全量 222 条。
>
> **语言适配声明**：本次变更代码为 TypeScript/Node（系分 A06 选型，仓库无 Java 工程）。本技能 Java 守卫与任务产物硬性约束冲突时，按任务约束（产物强制输出优先于 skill 内部约定）沿用本技能 SDD 方法论对 TS 变更执行同等审查；Java 特有规则在 checklist 中标 `N/A(非Java)`，语言无关规则按 TS 语义逐条核对。逐文件核销明细见同目录 `2026-11-27-todo-core-cr-checklist.md`。

---

## 1. 审查范围

| 项 | 值 |
|----|-----|
| 审查文件数 | 30（源码 16 + 测试 5 + 脚手架 6 + 文档 3）；design.md/impl.md 作为评审基线输入 |
| 代码规模 | todo-app 共 1223 行（TS 1169 + SQL 24 + JSON 60），测试 28 用例 |
| 动态验证 | 未执行——环境无 node/npm/tsc（已探测确认，与 impl.md 记录一致），按降级协议以静态审查代替，见 §8 尾注 |

| 模块 | 路径 | 角色 |
|------|------|------|
| todo | todo-app/src/todo/（controller/service/repository/validator/types） | F01 业务链路：校验→注入创建人→参数化 INSERT+回查 |
| common | todo-app/src/common/（auth/config/constants/db/errors/feature-toggle/logger/response/trace） | 横切：登录态、错误码、出参、日志、trace、开关、连接池 |
| 组装 | todo-app/src/app.ts、index.ts | 中间件编排、全局兜底、优雅停机 |
| 脚手架/测试 | package.json、tsconfig*、sql/init.sql、tests/**、README | 构建、建表、28 个单测 |

---

## 2. 问题计数

| P0 | P1 | P2 |
|----|----|-----|
| 1 | 2 | 11 |

---

## 3. Step 2 — 功能（REQ）

> 20 个 REQ 全部来自 design.md 原文（§1.2、§5.0–5.2、§6.4、§7.1–7.3），逐条绑定变更文件核对，**无功能性 P0**。核心结论：

| REQ | 名称 | 结果 | Spec证据 | 代码证据 | 说明 |
|-----|------|------|----------|----------|------|
| REQ-1 | F01 新增待办（仅创建） | ✅ | design.md §1.2/§1.4 | app.ts:57-61 | 仅 POST /api/todos，无查询/编辑/删除路由，范围收敛 |
| REQ-2/3/4 | R01~R03 参数校验 | ✅ | design.md §5.1.3.1 规则表 | todo.validator.ts:28-52；测试 64/65、2000/2001 临界 | trim 后非空、≤64、描述≤2000 缺省空串，全部落地 |
| REQ-5 | R04 creator_id 服务端注入 | ✅ | design.md §5.1.2「creator_id 不接受前端传入」 | todo.validator.ts:54-56 白名单；todo.service.ts:22-25 | 前端伪造 creatorId 被丢弃，测试断言覆盖 |
| REQ-6 | R05 允许同名重复 | ✅ | design.md §5.1.3.1 R05/A04 | init.sql 无唯一索引 | 符合 spec（幂等豁免成立） |
| REQ-7 | R06 原文存储 | ✅ | design.md §5.1.3.1 R06 | todo.validator.ts:51 | name trim 为规约内动作，description 原文保留 |
| REQ-8/9 | 错误码/统一出参 | ✅ | design.md §5.0/§5.1.2 | constants.ts:13-19；response.ts:13-19 | TODO_001~003 + C03/C04 补充码均已登记 |
| REQ-10/14 | 登录态拦截/TODO_003 | ✅ | design.md §5.2/§6.4.2.3 | app.ts:49-54；auth-middleware.ts:18-32 | /healthz 白名单，/api/** 全拦截，Service 层二次防护 |
| REQ-11/12/13 | 64KB/非法 JSON/写库失败 | ✅ | design.md §5.1.3.1 异常场景表 | app.ts:30,32-35,46,74-91 | parse.failed/too.large→TODO_001；系统异常→TODO_002+traceId，无自动重试 |
| REQ-15 | 灰度/应急开关 | ⚠️ | design.md §7.2/§7.3 | feature-toggle.ts:20-68 | 链路完整（尾号灰度+TODO_004），但解析容错与生效时效见 P1-2 |
| REQ-16 | todo.create 埋点 | ✅ | design.md §7.1 | todo.controller.ts:29-43 | 成功/失败/耗时/错误码/traceId 齐全 |
| REQ-17 | 日志截断 | ✅(功能)/⚠️(P1-1) | design.md §6.4.3.2 | logger.ts:10-20 | 截断能力存在，但过覆盖伤及堆栈，见 P1-1 |
| REQ-18/19/20 | 表结构/DB 时间/ISO 8601 | ✅ | design.md §5.1.1.1/§5.0 | init.sql:13-24；repository.ts:24,55 | 六字段逐项一致；INSERT 不含时间列；gmtCreate 走 toISOString（fallback 分支 P2-7） |

---

## 4. Step 3 — 可读性检查

> Java 规则按 TS 惯例适配后核对（2 空格缩进为 TS 社区惯例，A3.3「4 空格」豁免；A7 Javadoc 对应 TSDoc）。

| 结果 | 说明 |
|------|------|
| ⚠️ A2 | **P2-8**：todo.validator.test.ts:12-13、todo.service.test.ts:15-16 同一模块拆两条 import，可合并为一条 |
| ✅ 其余 | A1/A3/A4/A5/A6/A7 全部通过：UTF-8、K&R、行宽达标、命名分层清晰（UpperCamel 类/lowerCamel 函数/UPPER_SNAKE 常量）、导出符号均有 TSDoc、注释引用系分章节号可溯源 |

---

## 5. Step 4 — 可靠性检查

| 域 | 参考 | 结果 | 等级 | 说明 |
|----|------|------|------|------|
| 可靠性 | reliability G1–G17 | ❌ | P0 | G8.2/G8.6/G9.1 命中（P0-1 连接池无界等待）；G16.2/G17.1 命中（P1-1/P1-2）；G10.1/G11.3/G14.3 命中（P2）；G2.1 幂等由 spec A04 裁决豁免 N/A |
| 安全 | security S1–S10 | ✅ | — | S1.1 全参数化、S8.1 登录拦截、S9.1 密钥环境注入、S9.4 SecureRandom 等价、S10.1 自定义头天然防 CSRF；其余场景 N/A |
| Bug 模式 | bug-pattern B/M/I（118） | ✅ | — | M007 命中（P2-5 停机 catch 无日志）；其余语言无关项均核销通过，Java 特有项 N/A |
| 预扫 | scan-all-rules.sh | ✅ | — | `No findings. 52/222 rules scanned`（TS 目标无脚本覆盖，全量 LLM 补扫） |

### 5.1 P0 详述

- **P0-1**（`G8.2`/`G8.6`/`G9.1` + spec 不符）`todo-app/src/common/db.ts:18-19` — **MySQL 连接池等待队列无上限且连接获取无超时，系分「连接获取设置超时上限」未落地**。
  - spec 证据：design.md:396「数据访问封装 | mysql2 连接池 + 参数化 SQL，**连接获取设置超时上限**」；design.md:402「连接池获取设超时上限，**避免请求堆积拖垮进程**」；docs/modules/common/README.md:18 亦声称该能力已具备（文档与实现不符，佐证）。
  - 代码证据：`db.ts` 仅设置 `connectTimeout`（TCP 建连超时）与 `waitForConnections: true, queueLimit: 0`；mysql2/promise 池在 connectionLimit 耗尽且 `queueLimit: 0` 时让请求**无限排队等待**，无获取阶段超时、无快速失败。
  - 后果：MySQL 变慢/挂起（如锁表、网络半开）时，全部写请求悬挂堆积，事件循环内存膨胀直至进程不可用，且故障会放大为全站雪崩——正是 spec 明确要求防住的场景。`docs/modules/common/README.md:18` 声称「连接获取超时上限」已实现，文档失真。

### 5.2 P1 详述

- **P1-1**（`G16.2`，行内等级 P1）`todo-app/src/common/logger.ts:6-12,17` — **日志截断过覆盖：errorStack 被 200 字符截断**。`sanitizeFields` 对所有 string 字段统一 `truncateText`，异常堆栈（典型数百~数千字符）仅保留前 200 字符，深层调用链（尤其 mysql2 异常根因帧）丢失，异常路径可追溯性受损。traceId 本身完好。
- **P1-2**（`G17.1`，行内等级 P0；综合 spec 可达性降为 P1）`todo-app/src/common/feature-toggle.ts:24` — **应急开关解析不容错 + 生效依赖重启**。① `rawEnabled.trim() !== 'false'` 仅精确匹配小写 `false`，运维配置 `False`/`FALSE`/`0` 时开关**不生效**，紧急止血操作存在失灵隐患；② 配置在启动期解析为快照（index.ts:12-15），运行期无热更新通道，与 design.md:455「一键关闭……秒级生效」的承诺存在差距（K8s env 变更需滚动重启）。内部应用 + 滚动重启可兜底，建议至少做大小写/布尔值容错，并与验收方确认生效时效口径。

### 5.3 P2 清单

| # | 定位 | 说明 |
|---|------|------|
| P2-1 | todo-app/src/todo/todo.controller.ts:48-56 + app.ts:84-90 | 系统异常双重 error 日志（controller 先记再 throw，全局兜底再记一次），告警双计、噪音翻倍；建议 controller 仅 BizError 分支落日志，系统异常直接上抛 |
| P2-2 | todo-app/src/common/db.ts:10-21 | 未显式指定 mysql2 `timezone`（默认 'local'），DATETIME 无时区语义；应用容器与 DB 时区不一致时 gmtCreate 输出偏移（G14.3） |
| P2-3 | todo-app/src/common/auth-middleware.ts:19-20 | x-user-id 仅 trim 未限长；超长值透传触发 DB `creator_id varchar(32)` 1406 → 用户收到 TODO_002（G11.3 入参防御缺失） |
| P2-4 | todo-app/src/app.ts:32-35 | `isBodyParseError` 仅识别 entity.parse.failed/entity.too.large；charset.unsupported 等其他 body-parser 错误将误归 TODO_002（应为 TODO_001） |
| P2-5 | todo-app/src/index.ts:27-28 | `pool.end().catch(() => process.exit(1))` 失败路径无日志直接退出（M007/G16.4），停机故障不可排查 |
| P2-6 | todo-app/src/index.ts:22-30 | 优雅停机无超时兜底：存在悬挂连接时 `server.close` 回调不触发，进程不退出，依赖 K8s SIGKILL |
| P2-7 | todo-app/src/todo/todo.repository.ts:55 | `String(row.gmt_create)` fallback 分支可能输出非 ISO 格式（如 `2026-11-27 10:30:00`），破坏 data.gmtCreate 出参契约一致性（G10.1） |
| P2-8 | todo-app/tests/todo/todo.validator.test.ts:12-13、todo.service.test.ts:15-16 | 同一模块重复 import 语句，可合并（A2） |
| P2-9 | todo-app/package.json、tsconfig.json | 未提交 package-lock.json（依赖不可复现）；无 lint 脚本；tsconfig 无 sourceMap（生产堆栈无行号映射） |
| P2-10 | todo-app/src/common/feature-toggle.ts:33-36 | 灰度尾号非法片段（如 `13`）静默忽略，灰度范围与运维预期不一致时无启动告警 |
| P2-11 | todo-app/src/index.ts:18 | `app.listen` 未监听 `error` 事件，端口冲突（EADDRINUSE）时以裸未捕获异常退出，无结构化日志 |

---

## 6. Step 5 — 自定义扩展检查

| 域 | 参考 | 结果 | 等级 | 说明 |
|----|------|------|------|------|
| 自定义扩展 | customized-checklist.md U* | N/A | — | 未启用自定义规则（该文件仅含示例项） |

---

## 7. 结论

- **合并建议**：**修复后合并**（1 项 P0 必须修复后才能进入合并流程；功能性 REQ 全部满足，架构与 spec 高度一致）。
- **P0**：1. `db.ts:18-19` 连接池等待无上限且无获取超时，系分 §5.2/§6.1 明确要求未落地，DB 故障时请求堆积可拖垮进程（G8.2/G8.6/G9.1）。
- **P1**：1. `logger.ts` 截断 errorStack 伤及排障上下文（G16.2）；2. `feature-toggle.ts:24` 应急开关解析不容错、生效需重启，与「秒级生效」承诺有差距（G17.1）。
- **P2**：11 项，集中在可观测性细节（双重日志、listen error、停机日志）、防御性校验（x-user-id 限长、body-parse 错误分类）与工程配套（lockfile/lint/sourcemap），不阻塞合并，建议随 P0 一并小步清理。
- **一句话**：功能实现与系分契合度高、安全基线扎实（全参数化/统一出参/登录拦截/白名单防伪造），但数据访问层可靠性短板（连接池无界等待）必须修复；验证方面因环境无 Node 运行时，28 个单测与编译**未经实际执行**，合并前须在具备环境处补跑 `npm run build && npm test`。

---

## 7.1 问题片段（必填）

> 规则适配：本次变更无 `.java` 文件，片段按实际 TS 代码给出（行号标注 `Lxx|`）。

### P0-1 `G8.2/G8.6/G9.1` `todo-app/src/common/db.ts:9-21` — 连接池无获取超时、等待队列无上限

片段范围：`todo-app/src/common/db.ts:9-21`

```ts
L 9|export function createDbPool(config: DbConfig): mysql.Pool {
L10|  return mysql.createPool({
L11|    host: config.host,
L12|    port: config.port,
L13|    user: config.user,
L14|    password: config.password,
L15|    database: config.database,
L16|    connectionLimit: config.connectionLimit,
L17|    connectTimeout: config.connectTimeoutMs,
L18|    waitForConnections: true,
L19|    queueLimit: 0,            // 问题：0 = 等待队列无上限；且无"获取连接"超时，
L20|    supportBigNumbers: true,  //       DB 挂起时请求无限排队堆积（spec 明确要求设超时上限）
L21|  });
```

spec 引文：design.md:396「mysql2 连接池 + 参数化 SQL，连接获取设置超时上限」；design.md:402「连接池获取设超时上限，避免请求堆积拖垮进程」。

### P1-1 `G16.2` `todo-app/src/common/logger.ts:6-17` — errorStack 被统一截断

片段范围：`todo-app/src/common/logger.ts:6-17`

```ts
L 6|const MAX_TEXT_FIELD_LEN = 200;
L 7|
L 8|export type LogLevel = 'info' | 'warn' | 'error';
L 9|
L10|function truncateText(value: string): string {
L11|  return value.length <= MAX_TEXT_FIELD_LEN ? value : `${value.slice(0, MAX_TEXT_FIELD_LEN)}...`;
L12|}
L13|
L14|function sanitizeFields(fields: Record<string, unknown>): Record<string, unknown> {
L15|  const sanitized: Record<string, unknown> = {};
L16|  for (const [key, value] of Object.entries(fields)) {
L17|    sanitized[key] = typeof value === 'string' ? truncateText(value) : value; // 问题：errorStack 等长字段被截断
```

### P1-2 `G17.1` `todo-app/src/common/feature-toggle.ts:24` — 应急开关解析不容错

片段范围：`todo-app/src/common/feature-toggle.ts:20-25`

```ts
L20|export function parseTodoCreateToggleConfig(
L21|  rawEnabled: string | undefined,
L22|  rawTailDigits: string | undefined,
L23|): TodoCreateToggleConfig {
L24|  const enabled = rawEnabled === undefined || rawEnabled.trim() !== 'false'; // 问题：'False'/'0' 均视为开启
L25|  const tailDigits = new Set<number>();
```

### P2 代表片段 `M007/G16.4` `todo-app/src/index.ts:24-29` — 停机失败无日志

片段范围：`todo-app/src/index.ts:24-29`

```ts
L24|    server.close(() => {
L25|      pool
L26|        .end()
L27|        .then(() => process.exit(0))
L28|        .catch(() => process.exit(1)); // 问题：连接池关闭失败无任何日志
L29|    });
```

其余 P2 片段从略，定位与说明见 §5.3 表（`path:line` 已逐条给出）。

---

## 8. 修复任务列表

> 与 §3–§7 中 ❌/⚠️ 对应；修复后可逐项核销。

### P0

- [ ] **P0** `todo-app/src/common/db.ts:18-19` — 为连接池增加获取侧超时与队列上限（如应用层 Promise.race 获取超时 / 限定 queueLimit 并在超限快速失败返回 TODO_002），使「连接获取设置超时上限、避免请求堆积」真正落地；同步修正 `docs/modules/common/README.md:18` 的能力描述。

### P1

- [ ] **P1** `todo-app/src/common/logger.ts:6-17` — 对 errorStack/errorMessage 等诊断字段豁免 200 字符截断（或单独提高上限，如 4000），仅对业务文本（description 类）保持截断。
- [ ] **P1** `todo-app/src/common/feature-toggle.ts:24` — 应急开关解析增加布尔容错（接受 false/FALSE/False/0/off），非法值启动时打 WARN 日志；与验收方确认「秒级生效」口径（热更新通道或接受滚动重启）。

### P2（可选）

- [ ] **P2** `todo-app/src/todo/todo.controller.ts:48-56` — 系统异常分支去除 controller 内 error 日志，仅上抛交全局兜底单点记录，消除双写。
- [ ] **P2** `todo-app/src/common/db.ts` — 显式配置 mysql2 `timezone`（如 'Z'）并在部署约定中锁定应用与 DB 时区一致。
- [ ] **P2** `todo-app/src/common/auth-middleware.ts:19-20` — 对 x-user-id 增加长度上限校验（≤32，超长按 TODO_003 拒绝）。
- [ ] **P2** `todo-app/src/app.ts:32-35` — 扩充 body-parse 错误类型识别（charset.unsupported、entity.verify.failed、request.aborted）归入 TODO_001。
- [ ] **P2** `todo-app/src/index.ts:27-28` — pool.end 失败路径补 error 日志后再退出。
- [ ] **P2** `todo-app/src/index.ts:22-30` — 优雅停机增加超时兜底（如 10s 后强制 process.exit）。
- [ ] **P2** `todo-app/src/todo/todo.repository.ts:55` — gmt_create 非 Date 分支改为显式解析/报错，保证恒输出 ISO 8601。
- [ ] **P2** `todo-app/tests/todo/todo.validator.test.ts:12-13`、`todo.service.test.ts:15-16` — 合并同一模块的重复 import。
- [ ] **P2** `todo-app/package.json`、`tsconfig.json` — 提交 package-lock.json、补 lint 脚本、开启 sourceMap。
- [ ] **P2** `todo-app/src/common/feature-toggle.ts:33-36` — 灰度配置含非法片段时启动打 WARN 日志。
- [ ] **P2** `todo-app/src/index.ts:18` — 监听 server `error` 事件输出结构化日志后退出。

> **[降级说明]** 环境无 node/npm/tsc（已探测确认），`npm run build` 与 28 个单测未能实际执行；本次评审为静态审查。合并前须在具备 Node ≥18 环境处补跑：`cd todo-app && npm install && npm run build && npm test`，并按 impl.md 遗留风险清单在联调环境执行 `sql/init.sql` 核对表结构。
