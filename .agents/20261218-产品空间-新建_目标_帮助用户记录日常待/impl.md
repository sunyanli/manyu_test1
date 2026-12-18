# 待办事项（产品空间-新建）编码实现报告

> | 项目 | 内容 |
> |------|------|
> | 版本 | v1.0 |
> | 日期 | 2026-12-18 |
> | 输入 | 同目录 `design.md`（系分方案 v1.0） |
> | 技能 | dtazziboot-java-coding-standards |

## 模块进度追踪

| 序号 | 模块 | READ | TEST | IMPL | CHECK | DOCS | 状态 |
|:----:|------|:----:|:----:|:----:|:-----:|:----:|------|
| 1 | todo | ✅ | ✅ | ✅ | ✅ | ✅ | 已完成 |

## READ: todo

- **模块职责**：待办事项的创建与持久化（最小闭环：仅创建）。
- **关键类**：`TodoItem`（entity）、`TodoCreateRequest`/`TodoItemVO`（dto）、`TodoItemMapper`（mapper）、`TodoService`/`TodoServiceImpl`（service）、`TodoController`（controller）、`TodoStatus`（constant）。
- **依赖关系**：MySQL `todo_item` 表；`EmployeeMapper`（R03 创建人存在性校验）；公共组件 `ApiResponse`/`BusinessException`/`GlobalExceptionHandler`/`Constants`。
- **已加载规范**：naming.md、exception-logging.md、mysql.md、unit-testing.md（每个模块必读）。

### 落地决策（对系分假设的处理）

| 假设 | 落地方式 |
|------|----------|
| A01 名称必填/描述选填 | `@NotBlank + @Size(max=100)` / `@Size(max=500)`，Service 层二次校验 |
| A02 创建人身份来源 | 采用过渡方案：入参显式传 `creatorId`（@NotNull）。当前 SecurityConfig 为 InMemory 用户、无员工身份绑定，待统一身份体系后改服务端填充 |
| A03 租户隔离 | `tenant_id` 字段落库固定 `default`，无多租户逻辑 |
| A04 长度上限 | title varchar(100)、description varchar(500) |

错误码映射：`ApiResponse.code` 为 int 型（项目既有约定），业务错误统一 code=400，`TODO_001/002/003` 以消息前缀承载（`BusinessException(400, "TODO_001: ...")`），JSR-303 校验消息同样带前缀，全链路可溯源；`TODO_500` 由 `GlobalExceptionHandler` 兜底（code=500）。

## TEST: todo

**测试文件**：`src/test/java/com/example/orgmgmt/service/TodoServiceImplTest.java`
（包路径 `com.example.orgmgmt.service`，与既有 `EmployeeServiceImplTest` 惯例一致；JUnit 5 + Mockito 严格模式，不连真实库）

| 方法 | 测试场景 | 状态 |
|------|----------|:----:|
| shouldCreateTodoSuccessfully | 正常路径（含落库字段 captor 断言） | ✅ |
| shouldTrimTitleWhitespace | 标题首尾空白去除（R01） | ✅ |
| shouldDefaultDescriptionToEmptyWhenNull | 描述缺省为空串（R02） | ✅ |
| shouldThrowExceptionWhenTitleBlank | 标题空白 → TODO_001 | ✅ |
| shouldThrowExceptionWhenTitleTooLong | 标题 101 字符 → TODO_001 | ✅ |
| shouldCreateWhenTitleExactly100Chars | 边界值：标题恰好 100 字符 | ✅ |
| shouldThrowExceptionWhenDescriptionTooLong | 描述 501 字符 → TODO_002 | ✅ |
| shouldCreateWhenDescriptionExactly500Chars | 边界值：描述恰好 500 字符 | ✅ |
| shouldThrowExceptionWhenCreatorIdNull | creatorId 为空 → TODO_003 | ✅ |
| shouldThrowExceptionWhenCreatorNotExists | 创建人不存在 → TODO_003 | ✅ |

**测试覆盖摘要**：被测类 `TodoServiceImpl`；测试方法 10 个；覆盖 正常路径 ✓、参数校验 ✓、异常处理 ✓、边界值 ✓。未新增 Mock 依赖（复用 spring-boot-starter-test 自带 Mockito）。

## IMPL: todo

**已实现文件**：
- `src/main/resources/db/migration/V2__todo_item.sql` —— todo_item 建表（pk + idx_creator_id + idx_tenant_id）
- `src/main/java/com/example/orgmgmt/constant/TodoStatus.java` —— active/completed 枚举
- `src/main/java/com/example/orgmgmt/entity/TodoItem.java` —— `@TableName("todo_item")`，@Version 预留乐观锁
- `src/main/java/com/example/orgmgmt/dto/TodoCreateRequest.java` —— JSR-303 校验注解
- `src/main/java/com/example/orgmgmt/dto/TodoItemVO.java` —— gmtCreate `@JsonFormat(yyyy-MM-dd HH:mm:ss)`
- `src/main/java/com/example/orgmgmt/mapper/TodoItemMapper.java` —— BaseMapper
- `src/main/java/com/example/orgmgmt/service/TodoService.java` —— `TodoItemVO create(TodoCreateRequest request)`
- `src/main/java/com/example/orgmgmt/service/impl/TodoServiceImpl.java` —— R01~R04 落地，SLF4J 日志
- `src/main/java/com/example/orgmgmt/controller/TodoController.java` —— POST /api/todos

**编译验证**：⚠️ 环境受限（容器内无 `java`/`mvn` 命令，无法执行编译与单测），已降级为静态审查。

## CHECK: todo

### L1 静态检查

| 检查项 | 规范要求 | 符合情况 |
|--------|----------|:--------:|
| 命名规范 | 类名大驼峰、方法/变量小驼峰、常量全大写；Service 接口+Impl 后缀；枚举值全大写 | ✅ |
| 异常日志 | SLF4J + 占位符；业务异常用自定义 `BusinessException`；参数错误用 warn 级别；不打印请求体大字段 | ✅ |
| 安全规范 | MyBatis-Plus 参数化（无 `${}`/手写 SQL）；`@Valid` 输入校验；/api/todos 由 `anyRequest().authenticated()` 覆盖、未加白名单 | ✅ |
| MySQL 规范 | 表名/字段小写下划线；必备 id/gmt_create/gmt_modified；索引 idx_ 前缀；字段注释齐全；不建物理外键 | ✅ |
| 单元测试 | 测试类存在（同包镜像）、AAA 结构、Mockito 严格模式无冗余 stub、覆盖率摘要已输出 | ✅ |
| OOP/格式 | 包装类型防拆箱 NPE；null 预检查替代 try-catch；Lombok @Data 覆写 toString 供日志使用 | ✅ |

### L2 动态验证

| 验证项 | 状态 | 说明 |
|--------|:----:|------|
| 编译验证 | ⚠️ 跳过 | 环境无 JDK/Maven（`mvn`/`java`: command not found） |
| 单测验证 | ⚠️ 跳过 | 同上 |

### 📋 待人工验证

```bash
mvn compile -DskipTests
mvn test -Dtest=TodoServiceImplTest
# 联调：启动应用后 POST /api/todos（Basic Auth），校验 V2__todo_item.sql 迁移结果
```

**发现问题**：无。

## DOCS: todo

- 架构文档：**新建** `docs/ARCHITECTURE.md`（项目无 SSOT.md，采用默认路径；新增 todo 模块清单项与通用约定）
- 模块文档：**新建** `docs/modules/todo/README.md`（模块职责、关键类、依赖、API 列表、业务规则、安全说明）
- 编码报告：本文件 `.agents/20261218-产品空间-新建_目标_帮助用户记录日常待/impl.md`

## 变更清单汇总

| 类型 | 文件 |
|------|------|
| 新增-代码 | constant/TodoStatus.java、entity/TodoItem.java、dto/TodoCreateRequest.java、dto/TodoItemVO.java、mapper/TodoItemMapper.java、service/TodoService.java、service/impl/TodoServiceImpl.java、controller/TodoController.java |
| 新增-测试 | test/.../service/TodoServiceImplTest.java（10 个用例） |
| 新增-SQL | resources/db/migration/V2__todo_item.sql |
| 新增-文档 | docs/ARCHITECTURE.md、docs/modules/todo/README.md、impl.md（本报告） |
| 修改既有文件 | 无（零侵入既有组织架构模块） |

## 遗留风险

1. 编译/单测未在本环境执行，需按上方命令人工验证。
2. A02 创建人身份为入参透传过渡方案，前端/调用方需保证 creatorId 来源可信；接入统一身份体系后应改为服务端填充并移除该入参。
3. 重复提交未做幂等（系分已决策：客户端防抖 + 接受重复创建）。
