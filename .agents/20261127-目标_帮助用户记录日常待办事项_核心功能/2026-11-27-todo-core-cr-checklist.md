# Code Review Checklist

> **Change** todo-app 新增待办事项（F01） · **分支** task/DEV-f025f710-… · **Commit** 68eedde · **日期** 2026-11-27
>
> **AI**：唯一进度源；状态仅用 `⬜` `✅` `❌` `⚠️` `N/A`。
> **语言适配说明**：本次变更为 TypeScript/Node 工程（design.md A06 选型，仓库无 Java），Java 守卫按任务硬性约束（产物强制输出优先）改为**沿用本技能方法论对 TS 变更执行同等审查**。清单中 Java 特有规则（JUnit/Mockito/注解/线程池 API 等）标 `N/A(非Java)`；语言无关规则（SQL、日志、异常、开关、幂等、边界）按 TS 语义逐条核对。
> **预扫记录**：`scan-all-rules.sh todo-app/src todo-app/tests todo-app/sql` → `No findings. 52/222 rules scanned`（脚本目标为 Java 源码，对 TS 无命中，以下全部由 LLM 逐条补扫）。

---

## Step 1 — 执行队列（产物 A）

> 队列按 inputs 展开为仓库相对路径；Step4 汇总列语义：该文件在 Step4 审查中对 G/S 各节的最终结论（逐 ID 核销见 §4.1–4.3）。

| # | 文件（仓库相对路径） | 归属原因 | Step2 | Step3 | Step4(G/S) | Step5 | 总状态 |
|---|----------------------|----------|-------|-------|------------|-------|--------|
| 1 | todo-app/src/todo/todo.controller.ts | W01 链路/埋点 | ✅ | ✅ | ⚠️ P2-1 | N/A | ⚠️ 已审有问题 |
| 2 | todo-app/src/todo/todo.service.ts | S01/R04/复核 | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 3 | todo-app/src/todo/todo.repository.ts | 参数化 SQL/回查 | ✅ | ✅ | ⚠️ P2-7 | N/A | ⚠️ 已审有问题 |
| 4 | todo-app/src/todo/todo.validator.ts | R01~R03/R06 白名单 | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 5 | todo-app/src/todo/todo.types.ts | DTO/Command 契约 | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 6 | todo-app/src/common/auth-middleware.ts | TODO_003 拦截 | ✅ | ✅ | ⚠️ P2-3 | N/A | ⚠️ 已审有问题 |
| 7 | todo-app/src/common/config.ts | env 配置/默认值 | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 8 | todo-app/src/common/constants.ts | 错误码/长度常量 | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 9 | todo-app/src/common/db.ts | 连接池 | ✅ | ✅ | ❌ P0-1 | N/A | ❌ 已审有问题 |
| 10 | todo-app/src/common/errors.ts | BizError/asyncHandler | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 11 | todo-app/src/common/feature-toggle.ts | 应急/灰度开关 | ✅ | ✅ | ⚠️ P1-2/P2-10 | N/A | ⚠️ 已审有问题 |
| 12 | todo-app/src/common/logger.ts | 结构化日志/截断 | ✅ | ✅ | ⚠️ P1-1 | N/A | ⚠️ 已审有问题 |
| 13 | todo-app/src/common/response.ts | 统一出参 | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 14 | todo-app/src/common/trace.ts | traceId | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 15 | todo-app/src/app.ts | 组装/兜底/64KB | ✅ | ✅ | ⚠️ P2-1/P2-4 | N/A | ⚠️ 已审有问题 |
| 16 | todo-app/src/index.ts | 启动/优雅停机 | ✅ | ✅ | ⚠️ P2-5/P2-6/P2-11 | N/A | ⚠️ 已审有问题 |
| 17 | todo-app/package.json | 脚手架 | ✅ | ✅ | ⚠️ P2-9 | N/A | ⚠️ 已审有问题 |
| 18 | todo-app/tsconfig.json | 构建配置 | ✅ | ✅ | ⚠️ P2-9 | N/A | ⚠️ 已审有问题 |
| 19 | todo-app/tsconfig.test.json | 测试构建 | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 20 | todo-app/sql/init.sql | todo_item 表 | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 21 | todo-app/.gitignore | 忽略规则 | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 22 | todo-app/README.md | 使用文档 | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 23 | todo-app/tests/run-all.ts | 测试入口 | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 24 | todo-app/tests/support/test-utils.ts | 测试工具 | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 25 | todo-app/tests/common/feature-toggle.test.ts | 开关 8 用例 | ✅ | ⚠️ P2-8 | ✅ | N/A | ⚠️ 已审有问题 |
| 26 | todo-app/tests/todo/todo.validator.test.ts | 校验 14 用例 | ✅ | ⚠️ P2-8 | ✅ | N/A | ⚠️ 已审有问题 |
| 27 | todo-app/tests/todo/todo.service.test.ts | 服务 6 用例 | ✅ | ⚠️ P2-8 | ✅ | N/A | ⚠️ 已审有问题 |
| 28 | docs/ARCHITECTURE.md | 架构文档 | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 29 | docs/modules/common/README.md | 模块文档 | ✅ | ✅ | ⚠️ P0-1 佐证 | N/A | ⚠️ 已审有问题 |
| 30 | docs/modules/todo/README.md | 模块文档 | ✅ | ✅ | ✅ | N/A | ✅ 已审 |
| 31 | .agents/…/design.md | 评审基线（spec） | N/A(基线) | N/A | N/A | N/A | ✅ 已审 |
| 32 | .agents/…/impl.md | 实现报告 | N/A(基线) | N/A | N/A | N/A | ✅ 已审 |

收口核对：队列 `⬜` 为 0；28 个变更文件全部完成 Step2→Step5（design.md/impl.md 为评审基线输入，标 N/A）。

---

## Step 2 — 功能（产物 B）

> REQ 均摘自 design.md 原文；不符标 P0。经逐文件核对，**全部 REQ 满足，无功能性 P0**。

| REQ | Scenario | Spec证据（原文/章节） | 关联文件 | 状态 | 代码证据（文件/测试/接口） |
|-----|----------|----------------------|----------|------|----------------------------|
| REQ-1 | F01 提交名称+描述→持久化一条待办 | design.md §1.2/§1.4「最小闭环仅创建」 | app.ts、todo.controller.ts | ✅ | app.ts:57-61 POST /api/todos；无查询/编辑/删除路由 |
| REQ-2 | R01 name trim 后非空 | design.md §5.1.3.1 规则表 R01 | todo.validator.ts | ✅ | todo.validator.ts:33-36；todo.validator.test.ts:90-99 |
| REQ-3 | R02 name ≤64 字符 | design.md §5.1.3.1 R02 | todo.validator.ts | ✅ | todo.validator.ts:37-39；测试 64/65 边界用例 |
| REQ-4 | R03 description ≤2000 缺省空串 | design.md §5.1.3.1 R03 | todo.validator.ts | ✅ | todo.validator.ts:42-52；测试 2000/2001 边界 |
| REQ-5 | R04 creator_id 服务端注入、忽略前端 | design.md §5.1.2「creator_id 不接受前端传入」 | auth-middleware.ts、validator、service | ✅ | validator.ts:54-56 白名单；service.ts:22-25；测试 should_ignoreExtraFields |
| REQ-6 | R05 允许同名重复创建 | design.md §5.1.3.1 R05/假设A04 | sql/init.sql、repository | ✅ | init.sql 无唯一索引；service 无查重逻辑 |
| REQ-7 | R06 名称/描述按原文存储 | design.md §5.1.3.1 R06 | todo.validator.ts | ✅ | name trim（规约内）+description 原文；测试 should_keepDescriptionAsIs |
| REQ-8 | 错误码 TODO_001/002/003 | design.md §5.1.2 错误码表 | constants.ts | ✅ | constants.ts:13-15；TODO_004/COMMON_001 为 impl C03/C04 已登记决策 |
| REQ-9 | 统一出参 {code,msg,data} | design.md §5.0 全局约定 | response.ts | ✅ | response.ts:13-19 |
| REQ-10 | /api/** 全局登录态拦截+白名单 | design.md §5.2/§6.4.2.3 | app.ts、auth-middleware.ts | ✅ | app.ts:49-54（/healthz 免登）；auth-middleware.ts:18-32 |
| REQ-11 | 请求体 ≤64KB 限制 | design.md §5.1.3.1 异常场景 | app.ts | ✅ | app.ts:30,46 express.json limit |
| REQ-12 | 非法/缺失 JSON → TODO_001 | design.md §5.1.3.1 异常场景 | app.ts | ✅ | app.ts:32-35,74-78（parse.failed/too.large→TODO_001） |
| REQ-13 | 写库失败→TODO_002+ERROR 日志+traceId+不重试 | design.md §5.1.3.1 异常场景 | app.ts、todo.controller.ts | ✅ | app.ts:84-91；controller.ts:47-56 throw 交兜底；无重试代码 |
| REQ-14 | 未登录→TODO_003 | design.md §5.1.2/§6.4.2.3 | auth-middleware.ts、service | ✅ | auth-middleware.ts:21-29；service.ts:23-25 双重防护 |
| REQ-15 | 工号尾号灰度+应急开关（三板斧 7.2/7.3） | design.md §7.2/§7.3 | feature-toggle.ts、app.ts | ⚠️ | feature-toggle.ts:20-68 链路完整；但解析仅精确匹配 'false'、env 启动期快照，见 P1-2 |
| REQ-16 | 创建链路埋点 todo.create（结果/耗时/错误码） | design.md §7.1 | todo.controller.ts | ✅ | controller.ts:29-43 info/warn 带 costMs/traceId/errorCode |
| REQ-17 | 日志大文本截断防刷屏 | design.md §6.4.3.2 | logger.ts | ✅ | logger.ts:10-20（截断过覆盖导致 P1-1，属可靠性问题非功能缺失） |
| REQ-18 | todo_item 表结构 6 字段+仅主键索引 | design.md §5.1.1.1 | sql/init.sql | ✅ | init.sql:13-24 字段/类型/默认值/字符集逐项一致 |
| REQ-19 | 时间字段 DB 默认值维护、应用不传时间 | design.md §5.0/§6.3 | todo.repository.ts | ✅ | repository.ts:24 INSERT 不含时间列；gmt_create DB 默认值 |
| REQ-20 | data.gmtCreate 输出 ISO 8601 | design.md §5.1.2 data 结构 | todo.repository.ts | ✅ | repository.ts:55 toISOString（正常路径；fallback 分支 P2-7） |

---

## Step 3 — 可读性检查（产物 C）

> 对照 readability-checklist A1–A7，按 TS 惯例适配（缩进 2 空格为 TS 社区惯例，A3.3 的「4 空格」按语言惯例豁免；A7 Javadoc 对应 TSDoc）。

| ID | 检查项 | 状态 | 备注（命中写 `path:line`） |
|----|--------|------|----------------------------|
| A1 | 源文件格式（UTF-8/无 Tab/命名一致） | ✅ | 全部文件 UTF-8、空格缩进；文件名与导出主体一致 |
| A2 | 文件结构/import 顺序 | ⚠️ | P2-8：todo.validator.test.ts:12-13、todo.service.test.ts:15-16 同一模块拆两条 import，可合并 |
| A3 | 代码样式（K&R/行宽/空格） | ✅ | 全仓一致 2 空格缩进、K&R 括号、行宽 ≤120 |
| A4 | 命名规范（类/方法/常量） | ✅ | 类 UpperCamel（TodoService）、函数 lowerCamel、常量 UPPER_SNAKE（ERROR_CODE_*） |
| A5 | 编码实践（无空 catch/无 finalize） | ✅ | catch 块均有处理或上抛（index.ts:28 catch 无日志归入可靠性 P2-5） |
| A6 | 特定元素样式 | ✅ | 无 switch/fall-through 场景；修饰符顺序符合 TS 惯例 |
| A7 | 文档注释（Javadoc→TSDoc） | ✅ | 导出接口/函数均有中文 TSDoc（types.ts、validator.ts、db.ts 等） |

---

## Step 4 — 可靠性检查（产物 D）

> 预扫：`scan-all-rules.sh` 输出 `No findings. 52/222 rules scanned`（Java 目标，TS 无脚本覆盖）。以下 118 条 B/M/I + 54 条 G + 29 条 S 全部由 LLM 逐条核销；等级 Blocker→P0、Major→P1、Info→P2，G/S 以行内等级为准。

### 4.1 Bug 模式（bug-pattern-checklist.md）

| ID | 状态 | 备注 |
|----|------|------|
| B001 | ✅ | feature-toggle.ts:33 `Number(trimmed)` 已用 `Number.isInteger` 防御非法字面量 |
| B002 | N/A(非Java) | Arrays.equals 为 Java API |
| B003 | N/A(非Java) | |
| B004 | N/A(非Java) | |
| B005 | N/A(非Java) | |
| B006 | ✅ | 自定义 assertEquals(actual, expected)（test-utils.ts:19），全部用例参数序一致 |
| B007 | ✅ | test-utils.ts:62 catch(err) 仅统计失败计数并输出，断言异常未被吞 |
| B008 | N/A(非Java) | 无线程池；Node 单线程事件循环 |
| B009 | N/A(非Java) | 无位运算 |
| B010 | N/A(非Java) | 无 BigDecimal/浮点构造 |
| B011 | ✅ | 无包装类型 `==` 比较（TS `===` 全部用于原始类型） |
| B012–B014 | N/A(非Java) | Calendar/集合泛型为 Java API；TS 无对应模式 |
| B015–B020 | N/A(非Java) | |
| B021 | N/A | 无 Redis/Jedis 依赖 |
| B022 | ✅ | 无 SimpleDateFormat；时间统一 `toISOString()`（logger.ts:26、repository.ts:55） |
| B023 | ✅ | 无「创建异常未抛出」——所有 `new BizError(...)` 均伴随 throw |
| B024 | N/A(非Java) | 无显式 Thread 创建 |
| B025 | N/A(非Java) | 无双括号初始化 |
| B026 | ✅ | 判空均用 `=== undefined/null`（validator.ts:23,44；auth-middleware.ts:20） |
| B027 | N/A | 未重写 equals |
| B028 | N/A(非Java) | |
| B029 | ✅ | 无 setter 字段错赋（BizError 构造器 this.code = code 正确） |
| B030 | N/A | 无浮点相等比较 |
| B031 | ✅ | 无 String.format 类占位符调用（模板字符串无占位符错位问题） |
| B032–B037 | N/A(非Java) | |
| B038 | ✅ | 无无条件自递归 |
| B039–B047 | N/A(非Java) | |
| B048 | N/A | 无 Math.round |
| B049–B052 | ✅ | 时间格式化仅 toISOString（ISO 标准无 DD/YYYY 误用面） |
| B053 | ✅ | assertThrowsAsync 未抛出时显式报错（test-utils.ts:52），等价 Assert.fail |
| B054–B055 | N/A(非Java) | 无 Mockito/EqualsTester |
| B056–B059 | N/A(非Java) | |
| B060 | ✅ | 三元分支无 null 拆箱路径（TS 静态类型保证） |
| B061–B063 | N/A(非Java) | |
| B064–B081 | N/A(非Java) | Optional/JUnit/Mockito/Transactional 等 Java 特有模式不存在；其中 B080 单测断言检查 ✅（28 用例全部含断言） |
| M001 | ✅ | 无重复条件分支 |
| M002–M003 | N/A(非Java) | |
| M004 | ✅ | 无 printStackTrace 类调用；异常经 logger.error 结构化输出（app.ts:84-90） |
| M005 | N/A(非Java) | 无内部类 |
| M006 | ⚠️→✅ | 复核：无编译期常量布尔表达式 |
| M007 | ⚠️ | P2-5：index.ts:27-28 `pool.end().catch(() => process.exit(1))` catch 无日志直接退出 |
| M008 | N/A | 未重写 equals/hashCode |
| M009 | ✅ | 无不兼容类型 equals |
| M010 | N/A | 无位运算 |
| M011–M012 | ✅ | 无 switch；无 finally return/throw |
| M013 | N/A | 无强制类型转换算术 |
| M014–M015 | N/A(非Java) | |
| M016 | ✅ | 时间输出统一 UTC（toISOString）；DB 连接时区为配置问题归 G14.3（P2-2） |
| M017–M026 | N/A(非Java) | JUnit/锁/枚举 switch/Optional/Mock/ThreadLocal 模式不存在 |
| M027 | N/A(非Java) | 无 ThreadLocal |
| I001 | ✅ | 异常断言同时校验 code+message（validator.test.ts:97-98） |
| I002–I003 | N/A(非Java) | 无 @Mock |
| I004 | ✅ | TS Date 仅用于格式化输出 UTC ISO，无跨区计算 |
| I005–I008 | N/A(非Java) | 无 JUnit 体系 |
| I009 | N/A | 统计规则，线上不启用 |
| I010 | N/A(非Java) | 无容器型测试 |

### 4.2 可靠性（reliability-checklist.md）

| ID | 状态 | 备注 |
|----|------|------|
| G1.1–G1.4 | N/A | 纯单表 INSERT，无读改写竞争（系分 §5.1.3.1 并发控制已裁决方案①） |
| G2.1 | N/A(spec裁决) | 写接口无幂等键——design.md §1.3 假设A04/§5.1.3.1 R05 明确「本期不做幂等键，允许同名重复」，spec 已豁免 |
| G2.2 | ✅ | 写库失败不自动重试（controller.ts:47 注释+无重试代码），无重复落库路径 |
| G2.3 | N/A | 无上游幂等约定 |
| G3.1–G3.2 | N/A | 单语句原子，无事务边界（系分 §5.1.3.1 事务说明） |
| G4.1–G4.3 | N/A | 无复杂 SQL/无索引列函数/无列表查询（仅主键回查） |
| G5.1 | N/A | 无 MQ |
| G6.1–G6.2 | N/A | 无缓存 |
| G7.1–G7.2 | N/A | 无调度任务 |
| G8.1 | ✅ | 业务异常 warn+出参、系统异常 error+上抛（controller.ts:36-56），无吞异常 |
| G8.2 | ❌ | **P0-1**：DB 慢/挂起时 pool.execute 无获取超时，请求无限排队堆积拖垮进程（db.ts:18-19），系分 §5.2/§6.1 明确要求「连接获取设置超时上限」未落地 |
| G8.3 | ✅ | 连接由 mysql2 池管理；停机 pool.end（index.ts:24-29）；无手工流/锁 |
| G8.4 | ✅ | SIGINT/SIGTERM → server.close → pool.end（index.ts:22-32）；缺超时兜底记 P2-6 |
| G8.5 | N/A(非Java) | 无 ThreadLocal |
| G8.6 | ❌ | **P0-1 同根因**：db.ts:19 `queueLimit: 0` = 等待队列无上限，等价「无界队列承载业务流量」 |
| G9.1 | ⚠️ | TCP 建连有 connectTimeout（db.ts:17）；但池等待阶段无超时/无快速失败，见 P0-1 |
| G9.2 | ✅ | connectTimeout 默认 5000ms（config.ts:40） |
| G9.3 | ✅ | 无自动重试路径 |
| G10.1 | ⚠️ | P2-7：repository.ts:55 gmt_create 非Date 分支 `String()` 可能输出非 ISO 串，破坏出参契约一致性 |
| G10.2 | ✅ | 全新接口无上下游版本耦合 |
| G11.1 | ✅ | 28 用例全部含断言；新增逻辑均有对应单测（validator/service/toggle） |
| G11.2 | ✅ | 覆盖空/边界（64/2000 临界、空白名、非字符串、null/array body）；并发路径由系分裁决豁免 |
| G11.3 | ⚠️ | P2-3：auth-middleware.ts:19-20 x-user-id 仅 trim 未限长，超长值透传将触发 DB 1406 → TODO_002 |
| G11.4 | N/A | 无数值运算/金额场景 |
| G12.1 | N/A | 无资金场景 |
| G12.2 | ✅ | 止血手段：TODO_CREATE_ENABLED 一键关闭入口（系分 §7.3） |
| G13.1 | ✅ | 日志级别正确：业务失败 warn（controller.ts:38）、系统异常 error（app.ts:84）、正常 info |
| G14.1 | N/A | 无金额 |
| G14.2 | N/A | 单租户（系分 §3 决策） |
| G14.3 | ⚠️ | P2-2：db.ts 未显式指定 timezone（mysql2 默认 'local'），DATETIME 无时区语义，应用容器与 DB 时区不一致时 gmtCreate 偏移；内网单时区部署风险低 |
| G14.4 | ✅ | 输出统一 ISO 8601 UTC，无本地化解析 |
| G15.1 | ✅ | 全新表 + CREATE TABLE IF NOT EXISTS 幂等（init.sql:13），无存量变更 |
| G15.2 | ✅ | 全新接口，无新旧共存 |
| G15.3 | ✅ | 不兼容风险由 TODO_CREATE_ENABLED/尾号灰度开关控制 |
| G16.1 | ✅ | todo.create 埋点含 result/costMs/errorCode/traceId（controller.ts:29-43） |
| G16.2 | ⚠️ | **P1-1**：logger.ts:6-12,17 对所有 string 字段截断 200 字符，errorStack 被截断，深层堆栈丢失，异常可追溯性受损（traceId 完好） |
| G16.3 | ✅ | 级别使用正确（warn/error/info 划分清晰） |
| G16.4 | ⚠️ | P2-5：index.ts:27-28 catch 无日志（同 M007）；无空 catch、无 printStackTrace |
| G17.1 | ⚠️ | **P1-2**：feature-toggle.ts:24 仅精确匹配小写 'false'（'False'/'0' 不生效）；且 env 为启动期快照，运行期改配置需重启生效，与系分 §7.3「秒级生效」存在差距 |
| G17.2 | ✅ | 降级预案=关闭入口返回友好提示（TODO_004） |
| G17.3 | ✅ | 纯新增表+接口，回滚零依赖（系分 §7.3）；init.sql 可保留 |

### 4.3 安全（security-checklist.md）

| ID | 状态 | 备注 |
|----|------|------|
| S1.1 | ✅ | 全参数化 `?` 占位（repository.ts:23-26,31-39），无字符串拼接 |
| S1.2 | N/A | 无 order by/group by/动态表名 |
| S1.3 | N/A | 无 like/in 查询 |
| S2.1 | ✅ | 出参统一 res.json（JSON 安全编码）；HTML 转义由系分 R06 裁决归展示端，API 无 HTML 输出 |
| S2.2–S2.3 | N/A | 无富文本/模板引擎 |
| S3.1–S3.3 | N/A | 无外部 URL 请求 |
| S4.1–S4.2 | N/A | 无命令执行 |
| S5.1–S5.2 | N/A | 无 XML 解析 |
| S6.1–S6.3 | N/A | 无反序列化（express.json 原生解析，无多态类型） |
| S7.1–S7.3 | N/A | 无文件上传下载 |
| S8.1 | ✅ | /api/** 全局 requireLogin（app.ts:54）；本期无资源读取故无归属权校验面（系分 §6.4.2.1） |
| S8.2 | ✅ | 创建操作为 POST |
| S8.3 | N/A | 无资源 ID 外露（响应 id 为主键回显，仅创建者自身可见链路） |
| S8.4 | N/A | 无自实现 Cookie 会话（SSO 由网关管理） |
| S9.1 | ✅ | DB 密码经环境变量注入（config.ts:37），无硬编码；.gitignore 排除 .env |
| S9.2 | ✅ | 日志无密码/token；userId 仅在灰度判断内部使用不落日志 |
| S9.3 | ✅ | 传输加密由 LB TLS 终结（系分 §2.4）；存储无敏感数据（系分 §6.4.3.1） |
| S9.4 | ✅ | traceId 用 crypto.randomUUID（trace.ts:12） |
| S10.1 | ✅ | POST 依赖自定义头 x-user-id，跨站请求无法携带自定义头，天然防 CSRF |
| S10.2 | ✅ | 未配置 CORS（浏览器默认同源限制）；内网控制台同源访问 |
| S10.3 | N/A | 无 URL 跳转 |

---

## Step 5 — 自定义扩展检查（产物 E）

| ID | 状态 | 备注 |
|----|------|------|
| U1.1–U1.3 | N/A | customized-checklist.md 仅含示例项 |
| U2.1–U2.3 | N/A | 未启用自定义规则 |

---

## 终检（防漏检）

- [x] 执行队列 32 项全部非 `⬜`（基线文件标 N/A）；
- [x] Step 2 的 20 个 REQ 均非 `⬜`（19 ✅ + 1 ⚠️）；
- [x] Step 3 的 A1–A7 均非 `⬜`（6 ✅ + 1 ⚠️）；
- [x] Step 4 全部 B001–B081 / M001–M027 / I001–I010 与 G/S ID 均非 `⬜`（N/A 均附原因）；
- [x] Step 5 全部 U* ID 标 `N/A(未启用自定义规则)`；
- [x] 所有 `❌/⚠️` 已写入 report §7.1 并含 `ID + path:line`。
