# 待办事项-新建 设计规格

- 日期：2026-12-21
- 需求来源：1221产品空间-新建
- 目标：帮助用户记录日常待办事项
- 最小闭环：仅「创建待办事项」
- 目标用户：内部用户

## 1. 需求澄清结论

| 维度 | 结论 |
|---|---|
| 数据归属 | 全局共享池，不记录创建人/所属人，所有内部用户共享同一待办池 |
| 字段约束 | 事项名称必填（≤100 字符）；描述选填（≤500 字符） |
| 状态字段 | 数据表预留 `status`（TODO/DONE），创建时默认写入 `TODO`，本期不暴露状态修改能力 |
| 功能范围 | 仅一个「新建待办」接口；列表、完成、删除等均不在本期范围 |

## 2. 总体设计

在现有 orgmgmt 单体工程（Spring Boot 3.2.5 + MyBatis-Plus + MySQL + Spring Security）中新增 `todo` 模块，完整沿用 employee/department 模块的分层模式：Controller → Service → Mapper → Entity，统一返回 `ApiResponse`，参数校验使用 spring-boot-starter-validation，异常由现有 `GlobalExceptionHandler` 统一处理。

## 3. 数据表设计（`todo`）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | BIGINT | 主键，自增 | 待办 ID |
| name | VARCHAR(100) | NOT NULL | 事项名称 |
| description | VARCHAR(500) | 可空 | 事项描述 |
| status | VARCHAR(20) | NOT NULL，默认 'TODO' | 状态：TODO / DONE（DONE 为后续扩展预留） |
| create_time | DATETIME | NOT NULL | 创建时间，插入时自动填充 |
| update_time | DATETIME | NOT NULL | 更新时间，插入/更新时自动填充 |

## 4. 接口设计

### POST /api/todos — 新建待办事项

请求体（`TodoCreateRequest`）：

| 字段 | 类型 | 校验规则 |
|---|---|---|
| name | String | `@NotBlank` + `@Size(max = 100)` |
| description | String | `@Size(max = 500)`，可空 |

成功响应（200，`ApiResponse<TodoVO>`）：

| 字段 | 说明 |
|---|---|
| id | 生成的待办 ID |
| name | 事项名称 |
| description | 事项描述 |
| status | 固定为 `TODO` |
| createTime | 创建时间 |

错误处理：

- 参数校验失败 → 400，由现有 GlobalExceptionHandler 统一返回错误信息
- 系统异常 → 500，沿用全局异常处理

权限：沿用现有 `SecurityConfig` 的认证规则（内部用户登录后可访问），不新增特殊授权。

## 5. 代码结构（新增文件，不修改既有业务代码）

```
src/main/java/com/example/orgmgmt/
├── entity/Todo.java                  # MyBatis-Plus 实体，含审计字段自动填充
├── mapper/TodoMapper.java            # BaseMapper<Todo>
├── dto/TodoCreateRequest.java        # 创建请求 + 校验注解
├── dto/TodoVO.java                   # 创建结果视图
├── service/TodoService.java          # 接口：TodoVO create(TodoCreateRequest)
├── service/impl/TodoServiceImpl.java # 实现：写入 status=TODO，返回 TodoVO
└── controller/TodoController.java    # POST /api/todos
```

审计字段（create_time / update_time）的自动填充方式沿用现有实体（如 Employee）的既有实现，保持口径一致。

## 6. 测试策略

沿用工程现有 Spring Boot Test 体系：

- Service 层：创建成功（name 必填落库、status 默认 TODO）、name 为空/超长、description 超长时抛出校验异常
- Controller 层（如工程已有同类测试模式）：POST /api/todos 正常创建返回 200 及完整 TodoVO；非法入参返回 400

## 7. 非目标（YAGNI）

- 待办列表 / 查询 / 完成 / 删除接口
- 待办归属人、权限隔离
- 优先级、截止时间、标签等扩展字段
- 前端页面
