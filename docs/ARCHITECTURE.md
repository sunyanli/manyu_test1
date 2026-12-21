# 个人空间（personal-space）架构文档

## 1. 应用概述

个人空间应用面向内部用户，提供轻量的个人工作记录能力。本期最小闭环：**新建待办事项（仅创建）**。

- 技术栈：Java 17 + Spring Boot 3.3 + MyBatis + MySQL（主从）
- 部署形态：无状态多实例（≥2）+ SLB/Nginx 负载均衡 + MySQL 主从
- 对外入口：oneapi（`/api` 前缀 REST 接口），强制登录态校验

## 2. 分层结构

```
com.personal.space
├── common                  # 公共层
│   ├── context             # 登录用户上下文（LoginUser / LoginUserContext）
│   ├── exception           # 业务异常 BizException
│   └── model               # 通用出参 Result{code,msg,data}
├── web                     # Web 层（横切）
│   ├── interceptor         # 登录态拦截器
│   ├── config              # MVC 配置
│   └── handler             # 全局异常处理
└── todo                    # 待办事项模块
    ├── api                 # 开放接口层（controller / request / vo）
    ├── service             # Service 层（接口 + impl + dto）
    ├── dao                 # DAO 层（entity + mapper）
    └── common              # 模块内枚举（状态 / 错误码）
```

调用关系：Web 层 → Service 层 → DAO 层（单向依赖，无循环）。

## 3. 模块清单

| 模块 | 职责 | 依赖 |
|------|------|------|
| todo（待办事项） | 待办事项的创建、参数校验、归属人绑定、持久化 | MySQL；登录上下文（公司统一登录组件接入占位） |

## 4. 关键设计约束

- **水平权限隔离**：归属人 tenantId/userId 一律取登录上下文，请求体归属字段直接忽略（R03）。
- **错误码**：`{MODULE}_{SEQ}`，todo 模块为 TODO_001（参数）/ TODO_002（未登录）/ TODO_003（系统）。
- **通用出参**：`{code, msg, data}`，成功 code 为 OK。
- **数据库**：表名/字段名小写下划线；必备 id/gmt_create/gmt_modified；无外键；MyBatis 参数一律 `#{}`。
- **状态机**：status 创建时固定 TODO；DONE 流转为后续迭代预留。

## 5. 变更记录

| 日期 | 变更 | 说明 |
|------|------|------|
| 2026-12-21 | 新增 todo 模块 | 新建待办事项（F01/W01/S01），最小闭环仅创建 |
