# 代码评审报告 — 1221产品空间-新建（待办事项·新建）

- 评审日期：2026-12-21
- 评审范围：todo 模块全部 9 个新增文件（`review-package.diff`），对照设计规格 `docs/superpowers/specs/2026-12-21-todo-create-design.md`
- 评审方式：静态评审（依据 code-review-skill Java / Spring Boot 3 指南）+ 关键路径实证核查
- **评审结论：💬 Comment（通过，附重要建议）— 无 🔴 阻断项，`blocker_count = 0`**

---

## 1. 评审上下文

- 需求最小闭环：仅「创建待办事项」（名称必填 ≤100，描述选填 ≤500），内部用户认证后可用。
- 变更规模：9 个新文件 / 约 321 行 diff，无既有文件修改（`git status` 已由前置评审核实），规模适中无需拆分。
- 前置验证（progress.md 记录）：todo 模块 8 个 Java 文件独立编译通过；`TodoServiceImplTest` 2/2 PASS；全量 `mvn test` 因 Employee 模块在 HEAD 即存在的历史编译失败而不可用（与本次变更无关），已按降级协议执行范围验证。

## 2. 实证核查结果（本评审独立复核）

| 核查点 | 结果 |
|---|---|
| `GlobalExceptionHandler` 处理 `MethodArgumentNotValidException` → 400 | ✅（GlobalExceptionHandler.java:20-28） |
| `ApiResponse.success` 返回 code=200 | ✅（ApiResponse.java:16-18） |
| `SecurityConfig` 对 `/api/todos` 的约束 | ✅ `anyRequest().authenticated()` 覆盖，符合"内部用户登录后可用"，无需新增授权规则 |
| 工程内是否存在 `MetaObjectHandler` | ❌ **不存在**（`rg MetaObjectHandler` 全 `src/main/java` 零命中）——见发现 #1 |
| SQL 注入面 | ✅ 全部走 MyBatis-Plus `BaseMapper.insert` 参数化，无拼接 SQL |
| 分层与 DI | ✅ Controller→Service→Mapper，构造器注入（`@RequiredArgsConstructor`），Controller 无业务逻辑 |

## 3. 规格符合性

设计规格 §1-§5 全部落地：字段约束（`@NotBlank` + `@Size(100/500)`）、`status` 固定写入 `TODO`、仅 `POST /api/todos` 单接口、沿用 `ApiResponse` 与全局异常处理、YAGNI 范围内无越界实现（未出现列表/完成/删除等接口）。✅

## 4. 评审发现

### 🟡 [important] #1 响应中 `createTime` 恒为 `null`，与设计契约不符

**位置**：`TodoServiceImpl.java:36-39`（`convertToVO`）+ `Todo.java:24,27`

**问题**：实体声明了 `@TableField(fill = FieldFill.INSERT / INSERT_UPDATE)`，但**工程内不存在任何 `MetaObjectHandler` 实现**（全仓零命中），填充注解实际空转。MyBatis-Plus 默认字段策略 `NOT_NULL` 会将 `null` 的 `createTime/updateTime` 从 INSERT 语句剔除，数据库行依赖 `DEFAULT CURRENT_TIMESTAMP` 落库正确，但 **insert 后内存实体的 `createTime` 仍为 `null`**（仅 id 经 useGeneratedKeys 回填），导致接口响应 `"createTime": null`。设计规格 §4 明确承诺成功响应包含 `createTime`。

单测未暴露该问题：mock 仅回填 id，且断言未覆盖 `createTime`。

**建议（任选其一，改动均极小）**：
1. 在 service 中 insert 前显式 `todo.setCreateTime(LocalDateTime.now())`（最简，与库默认同语义）；
2. insert 后 `todo = todoMapper.selectById(todo.getId())` 再转 VO（多一次查询，换取与库完全一致）；
3. 工程级方案：补一个 `MetaObjectHandler`（可同时修复 Employee 模块同款的 `createdAt/updatedAt` 空转问题）。

**不定级为 🔴 的理由**：核心闭环（创建并正确落库 name/description/status）达成，库中数据正确，仅响应回显字段缺失；且 Employee 模块存在完全相同的既有模式，属工程级历史口径。但设计文档已对外承诺该字段，建议本期顺手修复（方案 1 仅一行）。

### 🟡 [important] #2 校验边界测试缺口

缺 `name=100`（边界通过）、`name=101` / `description>500`（校验失败）用例。现有 2 用例覆盖核心路径正确（`lenient()` 使用恰当，ArgumentCaptor 验证落库字段到位），属覆盖增强建议，计划阶段已明确从简。

### 🟢 [nit] #3 通配导入

`Todo.java:3`、`TodoController.java:10`、`TodoServiceImplTest.java:24` 使用通配导入，与工程既有风格（DepartmentController 等）一致，不阻断。

### 🟢 [nit] #4 状态值字符串化

`STATUS_TODO` 私有常量当前合理；后续引入 `DONE` 流转时建议迁入 `common/Constants`（与 `STATUS_ACTIVE` 既有模式对齐）或使用枚举，避免 stringly-typed 扩散。

### 🟢 [nit] #5 建表语句未显式声明 CHARSET/ENGINE

沿用 server 默认（V1 既有脚本同样如此，口径一致）；若未来名称含 emoji 可能受 `utf8` 三字节限制，本期可忽略。

### 🎉 [praise] 值得肯定

- 严格遵循工程既有分层与返回体约定，零既有文件改动，变更面干净；
- 单元测试设计专业：`lenient()` 避免无谓 stubbing 报错、ArgumentCaptor 精确验证落库内容；
- `V2__add_todo.sql` 注释与索引完备，`DONE` 预留语义在代码与 SQL 注释中均有说明。

## 5. 结论

| 项 | 值 |
|---|---|
| 评审决定 | 💬 Comment（可合入，建议顺手修复 #1） |
| 🔴 blocking | 0 |
| 🟡 important | 2 |
| 🟢 nit | 3 |
| **blocker_count** | **0** |

剩余风险：全量 `mvn test` 因 Employee 模块历史编译失败未执行（与本次变更无关）；todo 模块范围编译与单测已通过，残余风险低。
