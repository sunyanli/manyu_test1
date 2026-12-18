# todo 模块（待办事项）

## 职责

内部用户日常待办事项的记录。本期最小闭环仅实现「新增待办事项」，
查询/编辑/完成/删除均不在本期范围（status/tenant_id/version 字段为扩展预留）。

## 关键类

| 类 | 职责 |
|----|------|
| `TodoItem`（entity） | 待办事项数据对象，映射 `todo_item` 表 |
| `TodoCreateRequest`（dto） | 创建入参：title（必填≤100）、description（选填≤500）、creatorId（必填） |
| `TodoItemVO`（dto） | 创建结果视图：id/title/description/creatorId/status/gmtCreate |
| `TodoStatus`（constant） | 状态枚举：active（默认）/completed（预留） |
| `TodoItemMapper`（mapper） | MyBatis-Plus BaseMapper |
| `TodoService` / `TodoServiceImpl`（service） | 创建编排：R01~R03 校验 + R04 服务端赋值 |
| `TodoController`（controller） | oneapi REST 入口 |

## 依赖

- 向下依赖：MySQL `todo_item` 表（迁移脚本 `V2__todo_item.sql`）；`EmployeeMapper`（R03 创建人存在性校验，逻辑关联，不建外键）。
- 公共组件：`ApiResponse` / `BusinessException` / `GlobalExceptionHandler` / `Constants`。
- 不得依赖：组织架构模块的 Service（仅复用其 Mapper 做存在性校验）。

## API 接口列表

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 新增待办事项 | POST | `/api/todos` | 创建待办，返回 TodoItemVO；错误码 TODO_001（名称空/超长）、TODO_002（描述超长）、TODO_003（创建人非法）、TODO_500（系统异常兜底） |

## 业务规则

| 规则 | 描述 | 校验位置 |
|------|------|----------|
| R01 | title 去首尾空白后非空且 ≤100 | Controller（JSR-303）+ Service 双重校验 |
| R02 | description ≤500，未传按空串落库 | Controller（JSR-303）+ Service 双重校验 |
| R03 | creatorId 必须对应存在的员工 | Service（查 employees 表） |
| R04 | status=active、tenant_id=default 由服务端固定赋值 | Service |

## 安全说明

- `/api/todos` 纳入 `SecurityConfig` 统一认证（未加白名单）。
- 本期仅创建操作，无水平越权写入口；后续查询/操作类接口上线时必须补齐 creator_id 与当前用户的水平权限校验。
- 创建人身份为过渡方案：入参显式传 `creatorId`（系分假设 A02），待统一登录身份体系就绪后改由服务端从安全上下文填充。
