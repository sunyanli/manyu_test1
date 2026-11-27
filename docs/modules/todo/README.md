# todo 待办事项模块

## 职责

承载 F01 新增待办事项完整业务链路：入参校验（R01~R03）→ 创建人注入（R04）→ 参数化 INSERT → 按自增 id 回查拼装 DTO。最小闭环仅创建，无查询/编辑/删除。

## 关键类

| 类/函数 | 职责 |
|---------|------|
| validateCreateTodo | R01 name trim 非空；R02 ≤64；R03 description ≤2000 缺省空串；R06 原文保留；仅输出白名单字段，忽略前端 creatorId |
| TodoService.createTodo | S01：无登录态拒绝（TODO_003）→ Service 层复核 R01~R03 → 仓储写入（R05 允许同名重复） |
| MysqlTodoRepository.insertAndGet | `INSERT INTO todo_item (...) VALUES (?, ?, ?)` + `SELECT ... WHERE id = ?` 回查；时间由 DB 默认值维护 |
| toTodoDTO | DB 下划线行 → camelCase DTO（gmtCreate 转 ISO 8601） |
| TodoController.create | W01 `POST /api/todos`：埋点日志 `todo.create`（结果/耗时/错误码/traceId）、BizError 出参转换 |

## 依赖

- 向下依赖：common（错误码、出参、日志、trace、登录态）
- 向下依赖：MySQL `todo_item` 表（`todo-app/sql/init.sql`）

## API 接口列表

| 编号 | 接口 | 方法 路径 | 入参 | 出参 data | 错误码 |
|------|------|-----------|------|-----------|--------|
| W01 | 新增待办事项 | POST /api/todos | `{name 必填 ≤64, description 选填 ≤2000}` | `{id, name, description, creatorId, gmtCreate}` | TODO_001/002/003/004 |

## 测试

- `tests/todo/todo.validator.test.ts`（14 用例：R01/R02/R03、64/2000 边界、非法请求体、R04 忽略伪造字段、R06 原文保留）
- `tests/todo/todo.service.test.ts`（6 用例：正常路径、trim 复核、R04 拒绝、复核拦截、仓储异常透传）
