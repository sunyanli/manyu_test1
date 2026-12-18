# ARCHITECTURE.md

## 应用概览

`orgmgmt`：单体 Spring Boot 3.2.5 应用（Java 17 + MyBatis-Plus + MySQL + Spring Security），
平铺包结构：`controller / service(+impl) / mapper / entity / dto / constant / common / config / event`。

## 模块清单

| 模块 | 职责 | 依赖 |
|------|------|------|
| 组织架构模块（department / employee） | 部门管理、员工管理、调动/离职 | MySQL（departments / employees / transfer_records / audit_logs） |
| 待办事项模块（todo） | 待办事项的创建与持久化（最小闭环：仅创建） | MySQL（todo_item）、公共组件（ApiResponse / BusinessException / GlobalExceptionHandler） |

## 通用约定

- 统一出参：`ApiResponse{code, msg, data}`，成功 code=200；业务异常抛 `BusinessException`，由 `GlobalExceptionHandler` 统一转换。
- 错误码：业务消息中携带 `{MODULE}_{SEQ}` 前缀（如 `TODO_001`）便于溯源。
- 安全：`SecurityConfig` 对 `/api/**` 统一认证（`/api/employees/check` 除外），新增端点默认纳入认证拦截。
- 数据库：变更通过 `src/main/resources/db/migration/V{n}__*.sql` 迁移脚本发布；表必备 id/gmt_create/gmt_modified（存量表为 created_at/updated_at）；不使用物理外键，逻辑关联由应用层保证。
- 测试：Service 层 Mockito 单测（不连真实库），测试类位于 `src/test/java/com/example/orgmgmt/service/`。

## AI 编码约束

- 改动前先读本文件与对应模块文档（`docs/modules/{module}/README.md`）。
- 新增 REST 端点不得加入安全白名单，除非明确为公开接口。
- 数据库 Schema 变更必须新增迁移脚本，禁止修改已发布脚本。
