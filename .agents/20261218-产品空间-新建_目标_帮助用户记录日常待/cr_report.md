# Code Review Report

> **Change** `产品空间-新建（待办事项创建）` · **分支/Commit** `task/DEV-6067e258-f92d-11f1-83be-47d7742a16ba-…` / `ca5ce7b` · **日期** `2026-12-18` · **审查者** AI
>
> 驱动清单：`.agents/20261218-产品空间-新建_目标_帮助用户记录日常待/2026-12-18-todo-create-cr-checklist.md`
> 自动化预扫：`scan-all-rules.sh` 已执行（52/222 条），输出：`M016 ×1（P1）`、`A2.2 ×2（P2）`，P0=0。

---

## 1. 审查范围

| 项 | 值 |
|----|-----|
| `.java` 文件数 | 9（8 主代码 + 1 测试） |
| 非 Java 文件 | `V2__todo_item.sql`、`docs/ARCHITECTURE.md`、`docs/modules/todo/README.md`（跳过规则扫描，SQL 已做 G15.1 核对） |
| 变更行数 | 全部新增（新增文件合计约 490 行 Java + 14 行 SQL），无既有文件修改 |

| 类/接口 | 路径 | 角色 |
|---------|------|------|
| TodoStatus | `src/main/java/com/example/orgmgmt/constant/TodoStatus.java` | 状态枚举（active/completed） |
| TodoController | `src/main/java/com/example/orgmgmt/controller/TodoController.java` | W01 POST /api/todos |
| TodoCreateRequest | `src/main/java/com/example/orgmgmt/dto/TodoCreateRequest.java` | 创建入参（JSR-303） |
| TodoItemVO | `src/main/java/com/example/orgmgmt/dto/TodoItemVO.java` | 创建出参 |
| TodoItem | `src/main/java/com/example/orgmgmt/entity/TodoItem.java` | todo_item 实体 |
| TodoItemMapper | `src/main/java/com/example/orgmgmt/mapper/TodoItemMapper.java` | BaseMapper |
| TodoService | `src/main/java/com/example/orgmgmt/service/TodoService.java` | S01 服务接口 |
| TodoServiceImpl | `src/main/java/com/example/orgmgmt/service/impl/TodoServiceImpl.java` | R01–R04 业务规则实现 |
| TodoServiceImplTest | `src/test/java/com/example/orgmgmt/service/TodoServiceImplTest.java` | 10 个单测（JUnit5 + Mockito） |

---

## 2. 问题计数

| P0 | P1 | P2 |
|----|----|-----|
| 0 | 2 | 4 |

---

## 3. Step 2 — 功能（REQ）

### REQ-1: 新增待办事项接口（W01，POST /api/todos）

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| 已认证用户创建待办，返回 ApiResponse{code=200, data=TodoItemVO} | ✅ | design §4.1「W01 新增待办事项 POST /api/todos」；§5「成功 code=200」 | `TodoController.java:30-33`、`ApiResponse.java:17` | 路径、方法、出参结构一致 |

### REQ-2: R01 名称校验（TODO_001）

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| title trim 后为空或 >100 → TODO_001；trim 后落库 | ✅ | design §5.1.3.1 R01「title 去除首尾空白后必须非空且长度 ≤100」 | `TodoServiceImpl.java:50-54`；测试 `shouldTrimTitleWhitespace` / `shouldThrowExceptionWhenTitleBlank` / `shouldThrowExceptionWhenTitleTooLong` / `shouldCreateWhenTitleExactly100Chars` | Service 层先 trim 再校验，边界 100/101 均有测试 |

### REQ-3: R02 描述校验（TODO_002）

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| description 未传 → 空串落库；>500 → TODO_002 | ✅ | design §5.1.3.1 R02 | `TodoServiceImpl.java:57-61`；测试 `shouldDefaultDescriptionToEmptyWhenNull` / `shouldThrowExceptionWhenDescriptionTooLong` / `shouldCreateWhenDescriptionExactly500Chars` | 边界 500/501 均有测试 |

### REQ-4: R03 创建人合法性（TODO_003）

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| creatorId 为空或员工不存在 → TODO_003 | ✅ | design §5.1.3.1 R03 + 异常场景表「默认仅校验存在」 | `TodoServiceImpl.java:64-72`；测试 `shouldThrowExceptionWhenCreatorIdNull` / `shouldThrowExceptionWhenCreatorNotExists` | 与系分「仅校验存在性」决策一致 |

### REQ-5: R04 服务端固定赋值

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| status 固定 active、tenant_id 固定 default，外部不可指定 | ✅ | design §5.1.3.1 R04 | `TodoServiceImpl.java:74-84`；测试 captor 断言（`TodoServiceImplTest.java:95-100`） | 请求 DTO 无 status/tenantId 通道 |

### REQ-6: 统一出参与错误码

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| 错误码 TODO_001/002/003 可溯源；TODO_500 全局兜底 | ✅ | design §5.1.2 错误码表 | `TodoCreateRequest.java:15,20,28`、`TodoServiceImpl.java:53,60,66,71`、`GlobalExceptionHandler.java:36-40` | int code=400 + 消息前缀承载错误码（impl.md 已记录决策，因 ApiResponse.code 为 int 的既有约定） |

### REQ-7: 数据落库 todo_item

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| 表结构 9 字段 + 2 索引与设计一致 | ✅ | design §5.1.1.1 表结构/索引 | `V2__todo_item.sql:2-14`、`TodoItem.java:15-44` | 字段类型/默认值/注释逐一对账一致 |

### REQ-8: TodoStatus 枚举

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| 枚举取值 active/completed 与设计一致 | ✅ | design §5.1.1.2 | `TodoStatus.java:14-17` | — |

### REQ-9: 最小闭环（仅创建）

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| 无查询/编辑/完成/删除等超范围实现 | ✅ | design §1 排除范围 | 全部变更文件 | 无过度设计 |

---

## 4. Step 3 — 可读性检查

| 结果 | 说明 |
|------|------|
| ⚠️ | A1/A3/A4/A5/A6/A7 全部 ✅。**A2.2（P2）**：`TodoServiceImplTest.java:21` `import static org.junit.jupiter.api.Assertions.*;`、`:23` `import static org.mockito.Mockito.*;` 静态通配符 import（脚本预扫命中，LLM 复核确认；主代码 8 文件无此问题） |

---

## 5. Step 4 — 可靠性检查

| 域 | 参考 | 结果 | 等级 | 说明 |
|----|------|------|------|------|
| 可靠性 | `reliability-checklist.md` G1–G17 | ⚠️ | P2 | G16.1（P2）：日志埋点齐备，metrics 指标未落地（系分 §6.5 已规划后续接入）；其余已扫无命中或 N/A（无 MQ/缓存/调度/RPC/资金/多租户场景） |
| 安全 | `security-checklist.md` S1–S10 | ⚠️ | P1 | **S8.1（P1）**：creatorId 客户端透传未绑定登录身份，详见 §7.1；S1.1/S8.2/S9.2 ✅，其余 N/A |
| Bug 模式 | `bug-pattern-checklist.md` B/M/I（118） | ⚠️ | P1 | **M016（P1）**：`TodoServiceImpl.java:75` `LocalDateTime.now()` 未显式指定时区（脚本预扫命中）；其余 117 条已扫无命中 |

---

## 6. Step 5 — 自定义扩展检查

| 域 | 参考 | 结果 | 等级 | 说明 |
|----|------|------|------|------|
| 自定义扩展 | `customized-checklist.md` U* | N/A | — | N/A(未启用自定义规则)（清单仅含示例项；示例项 U1.1 要求的 `@Valid` 实际已满足） |

---

## 7. 结论

- **合并建议**：修复后合并（P1 建议修复；S8.1 为系分已接受的过渡方案，修复时机取决于统一身份体系落地，可登记跟踪不阻塞本期）
- **P0**：无
- **P1**：
  1. `S8.1` `TodoCreateRequest.java:28` — creatorId 入参透传存在水平越权写隐患（系分 A02 过渡方案，impl.md 遗留风险#2 已记录）；
  2. `M016` `TodoServiceImpl.java:75` — `LocalDateTime.now()` 未显式指定时区。
- **P2**：
  1. `A2.2` `TodoServiceImplTest.java:21,23` — 静态通配符 import；
  2. `G16.1` — 创建接口未落地 metrics 指标埋点（系分 §6.5 已规划）；
  3. `R01 边界语义` `TodoCreateRequest.java:16` — `@Size(max=100)` 作用于未 trim 的原始字符串，trim 后 ≤100 但原始 >100 的请求会被 Controller 层拒绝，与 R01「去除首尾空白后 ≤100」语义存在边界偏差（Service 层逻辑正确）；
  4. design §6.4.2.1 文档表述「用户只能以本人身份创建，无水平越权写入口」与 A02 过渡实现不符，建议修订文档或补充说明。
- **一句话**：功能与系分完全对账（REQ-1～9 全 ✅）、测试覆盖边界齐全、无 P0；主要风险为 A02 过渡方案下的创建人身份冒用隐患（已登记），整体质量良好。

---

## 7.1 问题片段

- **P1** `S8.1` `src/main/java/com/example/orgmgmt/dto/TodoCreateRequest.java:28` — 创建人 ID 由客户端入参传入，服务端未与登录身份绑定，已认证用户可冒用任意合法员工 ID 创建待办（水平越权写）。系分 A02 已决策为过渡方案，但需在统一身份体系落地后改为服务端填充。
  片段范围：`src/main/java/com/example/orgmgmt/dto/TodoCreateRequest.java:23-29`

```java
L23|    /**
L24|     * 创建人员工ID。
L25|     * 过渡方案（系分假设 A02）：当前无统一登录身份体系，由入参显式传入；
L26|     * 待安全上下文提供身份后改由服务端填充。
L27|     */
L28|    @NotNull(message = "TODO_003: 创建人身份缺失或非法")
L29|    private Long creatorId;
```

- **P1** `M016` `src/main/java/com/example/orgmgmt/service/impl/TodoServiceImpl.java:75` — `LocalDateTime.now()` 使用 JVM 默认时区，容器/宿主机时区配置漂移时落库时间可能不一致；建议显式指定 `ZoneId` 或统一封装时钟。
  片段范围：`src/main/java/com/example/orgmgmt/service/impl/TodoServiceImpl.java:74-84`

```java
L74|        // R04：服务端固定赋值 status/tenantId，外部不可指定
L75|        LocalDateTime now = LocalDateTime.now();
L76|        TodoItem todoItem = new TodoItem();
L77|        todoItem.setTitle(title);
L78|        todoItem.setDescription(description);
L79|        todoItem.setCreatorId(request.getCreatorId());
L80|        todoItem.setTenantId(DEFAULT_TENANT_ID);
L81|        todoItem.setStatus(TodoStatus.ACTIVE.getValue());
L82|        todoItem.setVersion(0);
L83|        todoItem.setGmtCreate(now);
L84|        todoItem.setGmtModified(now);
```

- **P2** `A2.2` `src/test/java/com/example/orgmgmt/service/TodoServiceImplTest.java:21,23` — 静态通配符 import，违反 import 规范（阿里巴巴规约不允许 `import static xxx.*` 之外的通配符；脚本按 A2.2 扫描静态通配符命中）。
  片段范围：`src/test/java/com/example/orgmgmt/service/TodoServiceImplTest.java:21-23`

```java
L21|import static org.junit.jupiter.api.Assertions.*;
L22|import static org.mockito.ArgumentMatchers.any;
L23|import static org.mockito.Mockito.*;
```

- **P2** `R01 边界语义` `src/main/java/com/example/orgmgmt/dto/TodoCreateRequest.java:16` — `@Size(max=100)` 校验未 trim 的原始字符串，与 R01「去除首尾空白后长度 ≤100」存在边界偏差（如原始 105 字符、trim 后 100 字符会被 Controller 拒绝，而按业务规则应通过）。
  片段范围：`src/main/java/com/example/orgmgmt/dto/TodoCreateRequest.java:14-17`

```java
L14|    /** 事项名称，去除首尾空白后非空，长度 ≤100 */
L15|    @NotBlank(message = "TODO_001: 事项名称为空或超长")
L16|    @Size(max = 100, message = "TODO_001: 事项名称为空或超长")
L17|    private String title;
```

- **P2** `G16.1` — 非 Java 定位：创建接口仅有日志埋点，metrics（调用量/成功率/耗时）未落地；系分 §6.5 已规划，建议随监控设施接入补齐。`N/A(非 Java)`

---

## 8. 修复任务列表

### P0

- 无待修复项。

### P1

- [ ] **P1** `src/main/java/com/example/orgmgmt/service/impl/TodoServiceImpl.java:75` — 将 `LocalDateTime.now()` 改为显式时区（如 `LocalDateTime.now(ZoneId.of("Asia/Shanghai"))`）或统一时钟封装
- [ ] **P1** `src/main/java/com/example/orgmgmt/dto/TodoCreateRequest.java:28` — 统一身份体系落地后，creatorId 改为服务端从安全上下文填充并移除该入参（本期登记跟踪，系分 A02 过渡方案）

### P2（可选）

- [ ] **P2** `src/test/java/com/example/orgmgmt/service/TodoServiceImplTest.java:21` — 展开 `org.junit.jupiter.api.Assertions.*` 为显式静态 import
- [ ] **P2** `src/test/java/com/example/orgmgmt/service/TodoServiceImplTest.java:23` — 展开 `org.mockito.Mockito.*` 为显式静态 import
- [ ] **P2** `src/main/java/com/example/orgmgmt/dto/TodoCreateRequest.java:16` — 消除 @Size 与 R01 trim 后长度的边界偏差（如自定义校验或放宽至 trim 前上限并文档化）
- [ ] **P2** `G16.1` — 为创建接口补齐 metrics 埋点（调用量/成功率/耗时）
- [ ] **P2** `.agents/20261218-产品空间-新建_目标_帮助用户记录日常待/design.md` §6.4.2.1 — 修订「用户只能以本人身份创建」表述，与 A02 过渡实现保持一致
