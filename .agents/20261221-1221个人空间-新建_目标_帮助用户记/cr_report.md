# Code Review Report

> **Change** `1221个人空间-新建（最小闭环：仅创建待办事项）` · **分支/Commit** `task/DEV-6067e258-f92d-11f1-83be-47d7742a16ba-1b3b0493-277a-4da4-af37-ddbb6c35fe55` / `82e5e3d`（[auto-dev] 编码实现） · **日期** `2026-12-21` · **审查者** AI
>
> 等级 **P0 / P1 / P2**；G/S 以 checklist 行内定义为准；Bug 模式以 `bug-pattern-checklist.md` 表头为准（Blocker→P0、Major→P1、Info→P2）。已先运行 `scan-all-rules.sh`（52/222 规则，命中 2 条，要点并入 §5），再由 LLM 完成脚本未覆盖项与复核。
> 驱动清单：`2026-12-21-todo-create-cr-checklist.md`（同目录，全部核销完成）。

---

## 1. 审查范围

| 项 | 值 |
|----|-----|
| `.java` 文件数 | `17`（主代码 16 + 测试 1） |
| 变更行数 | `+1417 / -0`（commit 82e5e3d，28 个文件；非 Java：pom.xml、application.yml、TodoItemMapper.xml、todo_item.sql、docs 等） |

| 类/接口 | 路径 | 角色（可选） |
|---------|------|--------------|
| `PersonalSpaceApplication` | `src/main/java/com/personal/space/PersonalSpaceApplication.java` | 启动类 + MapperScan |
| `LoginUser` / `LoginUserContext` | `src/main/java/com/personal/space/common/context/` | 登录用户载体 / ThreadLocal 上下文 |
| `BizException` / `Result` | `src/main/java/com/personal/space/common/` | 业务异常 / 通用出参 |
| `TodoController` | `src/main/java/com/personal/space/todo/api/controller/TodoController.java` | W01 POST /api/todo |
| `TodoCreateRequest` / `TodoCreateVO` | `src/main/java/com/personal/space/todo/api/` | oneapi 出入参 |
| `TodoErrorCodeEnum` / `TodoStatusEnum` | `src/main/java/com/personal/space/todo/common/enums/` | 错误码 / 状态枚举 |
| `TodoItemDO` / `TodoItemMapper` | `src/main/java/com/personal/space/todo/dao/` | 实体 / Mapper 接口 |
| `TodoService` / `TodoServiceImpl` | `src/main/java/com/personal/space/todo/service/` | S01 创建服务 |
| `TodoCreateParam` / `TodoCreateResult` | `src/main/java/com/personal/space/todo/service/dto/` | Service 层出入参 |
| `LoginInterceptor` / `WebMvcConfig` / `GlobalExceptionHandler` | `src/main/java/com/personal/space/web/` | 登录拦截 / MVC 配置 / 全局异常 |
| `TodoServiceImplTest` | `src/test/java/com/personal/space/todo/service/impl/TodoServiceImplTest.java` | 单测（5 用例） |

---

## 2. 问题计数

| P0 | P1 | P2 |
|----|----|----|
| 1 | 2 | 6 |

---

## 3. Step 2 — 功能（REQ）

### REQ-1: 新建待办事项（F01 / W01）

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| 提交 title+description → 持久化并返回 id/title/description/status/gmtCreate | ✅ | design §1.5 F01；§5.1.2 W01 出参表 | `TodoController.java:38-49`；`TodoServiceImpl.java:35-72`；`TodoCreateVO.java:28` `@JsonFormat(yyyy-MM-dd HH:mm:ss)`；`TodoServiceImplTest.java:45-67` | 响应结构与 §5.1.2 响应示例一致（code=OK、data 字段齐备） |

### REQ-2: 名称校验（R01）

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| title 去空格非空且 ≤128，违反返回 TODO_001 | ✅ | design §5.1.3 R01 | `TodoCreateRequest.java:15-16`；`TodoServiceImpl.java:37-40,51`；`GlobalExceptionHandler.java:35-40` | Spring 6 中 `MethodArgumentNotValidException` 继承 `BindException`，处理器可覆盖；`@Size` 按原始长度校验，严于 spec（trim 后 ≤128 但原始超长会被拒），属保守可接受 |

### REQ-3: 描述校验（R02）

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| description 选填 ≤512，缺省按空串存储 | ✅ | design §5.1.3 R02 | `TodoCreateRequest.java:20`；`TodoServiceImpl.java:53`；`TodoServiceImplTest.java:69-93` | — |

### REQ-4: 归属人取登录上下文（R03）

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| user_id/tenant_id 从登录上下文注入，请求体归属字段忽略；缺失→TODO_002 | ✅ | design §5.1.3 R03；§6.4.2.1 | `TodoCreateRequest.java`（无归属字段）；`TodoController.java:40-44`；`TodoServiceImpl.java:42-45`；`TodoServiceImplTest.java:104-115` | 机制上杜绝请求体伪造归属人；但占位拦截器的身份头信任问题见 §5 S8.1（P1） |

### REQ-5: 默认状态与时间（R04）

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| 新记录 status 固定 TODO，创建时间取数据库当前时间 | ✅ | design §5.1.3 R04 | `TodoServiceImpl.java:55`；`TodoItemMapper.xml:20-23`（`CURRENT_TIMESTAMP` + selectKey 回读） | — |

### REQ-6: 错误码与通用出参

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| TODO_001/002/003 语义与错误码表一致；出参 {code,msg,data}，成功 code=OK | ✅ | design §5 全局约定；§5.1.2 错误码表 | `TodoErrorCodeEnum.java:11-18`；`Result.java:32-38`；`GlobalExceptionHandler.java:26-50`；Test 断言 code（100-101,113-114,127-128） | — |

### REQ-7: 登录态校验

| Scenario | 结果 | Spec证据 | 代码证据 | 说明 |
|----------|------|----------|----------|------|
| /api/todo 强制登录态，未登录返回 TODO_002 | ✅ | design §6.4.2.3 | `WebMvcConfig.java:24`（`/api/**`）；`LoginInterceptor.java:33-36`；`LoginUserContext.java:37-43` | 拦截器 + getRequired 双保险 |

**Step 2 结论**：REQ-1~7 全部 ✅，无功能性不符（无 P0）。

---

## 4. Step 3 — 可读性检查

| 结果 | 说明（违规写 Ax.x 与 `path:行`） |
|------|--------------------------------|
| ⚠️ | A7.1（P2）：`Result.java:32,36` public static 方法 `ok`/`fail` 缺 Javadoc。其余 A1–A7 全部通过：无 `import *`、4 空格缩进、行宽 ≤120、命名规范、`@Override` 齐全、测试类命名符合 A4.7 |

---

## 5. Step 4 — 可靠性检查

| 域 | 参考 | 结果 | 等级 | 说明（列命中 ID 或「已扫无命中」） |
|----|------|------|------|-------------------------------------|
| 可靠性 | `reliability-checklist.md` G1–G17 | ⚠️ | P1–P2 | G14.2（P1，与 S8.1 同源：tenant/user 来自可伪造请求头占位实现）；G9.2（P2，JDBC socketTimeout 未显式配置，Hikari 默认 30s 兜底）；G11.2（P2，缺 title 全空白边界用例）；G16.1（P2，仅日志无指标埋点）；G17.1（P2，应急开关未实现，依赖配置中心基建）。G16.2 预扫命中经复核为**误报**（catch 内含带堆栈 error 日志） |
| 安全 | `security-checklist.md` S1–S10 | ❌ | P0–P2 | **S9.1（P0）：`application.yml:10-11` 数据库默认口令 `root`/`root` 硬编码**；S8.1（P1：占位拦截器信任可伪造身份头）；S9.3（P2：JDBC `useSSL=false`）。S1.1 全 `#{}` 参数化 ✅；S9.2 日志脱敏 ✅ |
| Bug 模式 | `bug-pattern-checklist.md` B/M/I（118 条核销） | ⚠️ | P1 | 预扫 + LLM 全量核销：仅 **M016（P1/Major）** 命中 `TodoServiceImplTest.java:76` `LocalDateTime.now()`（测试桩数据）；B/M/I 其余条目已扫无命中或 N/A |

---

## 6. Step 5 — 自定义扩展检查

| 域 | 参考 | 结果 | 等级 | 说明（列命中 ID 或「未启用自定义规则」） |
|----|------|------|------|------------------------------------------|
| 自定义扩展 | `customized-checklist.md` U* | N/A | — | N/A(未启用自定义规则)；示例项 U1.1（`@Valid` 校验）实际已满足（TodoController:39） |

---

## 7. 结论

- **合并建议**：**阻止合并**（修复 1 个 P0 后可合并；P1 项随统一登录组件接入一并闭环）
- **P0**：
  1. `S9.1` `src/main/resources/application.yml:10-11` — 数据库账号密码默认值 `root`/`root` 硬编码在配置文件中并随仓库分发，违反「密钥/凭证不硬编码」。应移除默认值（如 `${MYSQL_USERNAME:}`/`${MYSQL_PASSWORD:}`），强制由环境变量/配置中心注入。
- **P1/P2**：
  1. **P1** `S8.1`/`G14.2` `LoginInterceptor.java:31-32` — 占位实现直接信任客户端可伪造的 `X-Tenant-Id`/`X-User-Id` 头；若应用可被绕过网关直连则存在水平越权写入。上线前必须替换为公司统一登录组件的会话解析结果（impl.md 已列为遗留项，本次评审升级为合并前必办项的跟踪）。
  2. **P1** `M016` `TodoServiceImplTest.java:76` — `LocalDateTime.now()` 依赖系统默认时区；改用固定值 `LocalDateTime.of(...)` 或显式 `ZoneId`。
  3. **P2** `A7.1` `Result.java:32,36` — public static `ok`/`fail` 补 Javadoc。
  4. **P2** `G11.2` `TodoServiceImplTest.java` — 补 title 全空白（`" "`）→ TODO_001 边界用例。
  5. **P2** `G9.2` `application.yml:9` — 建议显式配置 JDBC `connectTimeout`/`socketTimeout`。
  6. **P2** `S9.3` `application.yml:9` — 生产环境建议开启 JDBC SSL。
  7. **P2** `G16.1`/`G17.1` — design §6.5/§7.3 的指标埋点与接口级应急开关依赖配置中心/监控基建，建议列入上线 checklist。
- **一句话**：功能实现与系分完全一致（REQ-1~7 全通过）、分层与规范质量高，但存在 1 个 P0（默认数据库口令硬编码）必须修复后方可合并；身份头占位实现须在接入统一登录组件后替换。

---

## 7.1 问题片段（必填）

- **P0** `S9.1` `src/main/resources/application.yml:10-11` — 数据库凭证默认值硬编码（非 Java 文件，附配置片段）。  
  片段范围：`src/main/resources/application.yml:7-11`（N/A(非 Java)，附 yml 片段）

```yaml
L 7|  datasource:
L 8|    driver-class-name: com.mysql.cj.jdbc.Driver
L 9|    url: ${MYSQL_URL:jdbc:mysql://localhost:3306/personal_space?useUnicode=true&characterEncoding=utf8mb4&useSSL=false&serverTimezone=Asia/Shanghai}
L10|    username: ${MYSQL_USERNAME:root}
L11|    password: ${MYSQL_PASSWORD:root}
```

- **P1** `S8.1`/`G14.2` `src/main/java/com/personal/space/web/interceptor/LoginInterceptor.java:31-32` — 直接信任可伪造身份头，占位实现上线前必须替换。  
  片段范围：`src/main/java/com/personal/space/web/interceptor/LoginInterceptor.java:29-39`

```java
L29|    @Override
L30|    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
L31|        String tenantId = request.getHeader(HEADER_TENANT_ID);
L32|        String userId = request.getHeader(HEADER_USER_ID);
L33|        if (!StringUtils.hasText(tenantId) || !StringUtils.hasText(userId)) {
L34|            throw new BizException(TodoErrorCodeEnum.UNAUTHORIZED.getCode(),
L35|                    TodoErrorCodeEnum.UNAUTHORIZED.getMsg());
L36|        }
L37|        LoginUserContext.set(new LoginUser(tenantId, userId));
L38|        return true;
L39|    }
```

- **P1** `M016` `src/test/java/com/personal/space/todo/service/impl/TodoServiceImplTest.java:76` — `LocalDateTime.now()` 依赖默认时区（预扫命中，测试桩）。  
  片段范围：`src/test/java/com/personal/space/todo/service/impl/TodoServiceImplTest.java:72-78`

```java
L72|        TodoCreateParam param = buildParam("  整理周报  ", null);
L73|        doAnswer(invocation -> {
L74|            TodoItemDO todoItem = invocation.getArgument(0);
L75|            todoItem.setId(1002L);
L76|            todoItem.setGmtCreate(LocalDateTime.now());
L77|            return 1;
L78|        }).when(todoItemMapper).insert(any(TodoItemDO.class));
```

- **P2** `A7.1` `src/main/java/com/personal/space/common/model/Result.java:32` — public static 工厂方法缺 Javadoc。  
  片段范围：`src/main/java/com/personal/space/common/model/Result.java:32-38`

```java
L32|    public static <T> Result<T> ok(T data) {
L33|        return new Result<>(SUCCESS_CODE, "SUCCESS", data);
L34|    }
L35|
L36|    public static <T> Result<T> fail(String code, String msg) {
L37|        return new Result<>(code, msg, null);
L38|    }
```

- **P2** `G11.2` `src/test/java/com/personal/space/todo/service/impl/TodoServiceImplTest.java:96-102` — 已覆盖 null 入参，缺 title 全空白边界用例。  
  片段范围：`src/test/java/com/personal/space/todo/service/impl/TodoServiceImplTest.java:95-102`

```java
L 95|    @Test
L 96|    void should_throwBizException_when_paramNull() {
L 97|        // Act & Assert
L 98|        assertThatThrownBy(() -> todoService.create(null))
L 99|                .isInstanceOf(BizException.class)
L100|                .extracting("code")
L101|                .isEqualTo(TodoErrorCodeEnum.PARAM_INVALID.getCode());
L102|    }
```

- **P2** `G9.2`/`S9.3` `src/main/resources/application.yml:9` — JDBC 超时未显式配置且 `useSSL=false`（非 Java 文件，附配置片段，同上 §7.1 首段 L9）。

- **P2** `G16.1`/`G17.1` — 非代码缺陷（指标埋点与应急开关依赖外部基建），代码片段 N/A(非 Java 代码定位，见 design §6.5/§7.3)。

---

## 8. 修复任务列表

### P0

- [x] **P0** `src/main/resources/application.yml:10-11` — 已移除 `MYSQL_USERNAME`/`MYSQL_PASSWORD` 的 `root` 默认值（改为空默认 `${MYSQL_USERNAME:}`/`${MYSQL_PASSWORD:}`），强制由环境变量/配置中心注入（S9.1）✅ 已修复 2026-12-21

### P1

- [ ] **P1** `src/main/java/com/personal/space/web/interceptor/LoginInterceptor.java:31-32` — 接入公司统一登录组件，以会话解析结果替换直接读取 `X-Tenant-Id`/`X-User-Id` 请求头的占位实现（S8.1/G14.2）➡️ 保留遗留：依赖外部统一登录组件基建，本仓库无法闭环；已在类 Javadoc 中补充安全警示，上线前必办
- [x] **P1** `src/test/java/com/personal/space/todo/service/impl/TodoServiceImplTest.java:76` — 已将 `LocalDateTime.now()` 改为固定值 `LocalDateTime.of(2026, 12, 21, 10, 30, 0)`（M016）✅ 已修复 2026-12-21

### P2（可选）

- [x] **P2** `src/main/java/com/personal/space/common/model/Result.java:32,36` — 已为 `ok`/`fail` 补充 Javadoc（A7.1）✅ 已修复 2026-12-21
- [x] **P2** `src/test/java/com/personal/space/todo/service/impl/TodoServiceImplTest.java` — 已补 title 全空白（`" "`）→ TODO_001 边界用例 `should_throwBizException_when_titleBlank`（G11.2）✅ 已修复 2026-12-21
- [x] **P2** `src/main/resources/application.yml:9` — 已显式配置 JDBC `connectTimeout=5000`/`socketTimeout=30000`；生产 SSL 通过 `MYSQL_URL` 整体覆盖注入 `useSSL=true`（默认 URL 仅本地开发使用，已加注释说明）（G9.2/S9.3）✅ 已修复 2026-12-21
- [ ] **P2** `G16.1`/`G17.1` — 上线 checklist 补齐接口 QPS/RT/错误率指标埋点与配置中心应急开关（design §6.5/§7.3）➡️ 保留遗留：依赖外部监控/配置中心基建
