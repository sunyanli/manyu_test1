# todo 待办事项模块

## 模块职责

待办事项的创建与持久化（本期最小闭环仅创建，不含查询/编辑/删除/完成）。

## 关键类说明

| 类 | 说明 |
|----|------|
| `TodoController` | oneapi 入口（POST /api/todo），登录上下文注入归属人 |
| `TodoService` / `TodoServiceImpl` | 业务服务：规则校验、实体组装（trim 名称、默认空描述、固定 TODO 状态）、持久化 |
| `TodoItemMapper` / `TodoItemMapper.xml` | 数据访问：单条 INSERT，回填自增 ID 与数据库创建时间 |
| `TodoItemDO` | 数据对象，对应表 `todo_item` |
| `TodoCreateRequest` / `TodoCreateVO` | Web 层入参 / 出参 |
| `TodoCreateParam` / `TodoCreateResult` | Service 层入参 / 出参 |
| `TodoStatusEnum` | 状态枚举：TODO（默认）、DONE（预留） |
| `TodoErrorCodeEnum` | 错误码：TODO_001 参数非法 / TODO_002 未登录 / TODO_003 系统异常 |

## 依赖关系

- MySQL 主库：单条 INSERT，无事务边界复杂度，无共享资源竞争。
- 登录上下文：`LoginUserContext`（ThreadLocal），由 `LoginInterceptor` 写入；生产环境替换为公司统一登录组件解析。

## API 接口列表

| 编号 | 方法 | 路径 | 说明 |
|------|------|------|------|
| W01 | POST | /api/todo | 新建待办事项（归属人取登录上下文，前端不可传） |

### 请求示例

```json
{
  "title": "整理周报",
  "description": "汇总本周个人空间相关进展"
}
```

### 响应示例

```json
{
  "code": "OK",
  "msg": "SUCCESS",
  "data": {
    "id": 1001,
    "title": "整理周报",
    "description": "汇总本周个人空间相关进展",
    "status": "TODO",
    "gmtCreate": "2026-12-21 10:00:00"
  }
}
```

## 数据表

- `todo_item`：DDL 见 `src/main/resources/sql/todo_item.sql`；索引 `idx_todo_item_user (tenant_id, user_id, status)` 为后续「我的待办列表」预留。
