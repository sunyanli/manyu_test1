> **文档元信息**
>
> | 项目 | 内容 |
> |------|------|
> | 文档版本 | v1.0 |
> | 作者 | auto-dev 系分流程 |
> | 创建日期 | 2026-12-18 |
> | 需求来源 | 产品空间-新建（任务上下文需求描述） |
> | 评审状态 | 待评审 |

# 待办事项（产品空间-新建）系分设计

## 1. 需求与范围

- **背景与目标**：帮助内部用户记录日常待办事项。本期实现最小闭环——创建待办事项。
- **核心功能**：新增待办事项，任务信息包含「事项名称」和「事项描述」。
- **约束与非功能要求**：目标用户为内部用户；复用现有单体应用 `orgmgmt`（Spring Boot 3.2.5 + MyBatis-Plus + MySQL）架构与统一出参结构；数据落库 MySQL。
- **排除范围**：待办事项的查询、编辑、完成/关闭、删除、提醒、列表展示均不在本期范围（状态字段仅为后续扩展预留）。

### 需求功能清单与优先级

| 编号 | 功能点 | 优先级 | PRD 原始描述/章节 | 备注 |
|------|--------|--------|-------------------|------|
| F01 | 新增待办事项 | P0 | 「核心功能：新增待办事项。任务信息：事项名称和描述。」「最小闭环：仅创建」 | 名称为必填，描述为选填（见 A01） |

### 假设与待确认项

| 编号 | 假设/待确认内容 | 当前假设 | 确认状态 |
|------|-----------------|----------|----------|
| A01 | 事项描述是否必填 | 假设：名称必填（≤100 字符）、描述选填（≤500 字符）。理由：「事项名称和描述」并列描述字段构成，名称是列表可识别的最小信息，描述通常为补充说明 | 待确认 |
| A02 | 创建人身份来源 | 假设：复用应用现有登录态/安全上下文获取内部用户身份，记录 creator_id；若当前环境无统一登录体系，则接口入参显式传 creatorId 过渡。理由：目标用户为内部用户，需归属到人 | 待确认 |
| A03 | 是否需要租户隔离 | 假设：预留 tenant_id 字段（默认 'default'），本期不启用多租户逻辑。理由：系分规范默认租户隔离，现有表结构未使用，预留以兼容未来 | 待确认 |
| A04 | 名称/描述长度上限 | 假设：名称 varchar(100)、描述 varchar(500)。理由：与现有 employees.name varchar(50)~varchar(100) 量级一致，控制单行长度 | 待确认 |

## 2. 架构与模块

### 功能架构

```mermaid
graph TB
    subgraph appName[orgmgmt 单体应用]
        subgraph interactionLayer[交互层]
            WebConsole[Web控制台 oneapi /api]
        end
        subgraph coreServiceLayer[核心服务层]
            subgraph orgModule[组织架构模块（已有）]
                DeptFunc[部门管理]
                EmpFunc[员工管理]
            end
            subgraph todoModule[待办事项模块（新增）]
                FuncCreate[新增待办事项 F01]
            end
        end
    end
```

- 交互层说明：复用现有 Spring MVC Controller 层，新增 `TodoController`，路径前缀 `/api`。
- 核心服务层说明：新增待办事项模块（Todo），职责为待办事项的创建与持久化；与组织架构模块无业务调用关系，仅共享公共组件（ApiResponse、GlobalExceptionHandler、MyBatis-Plus 配置）。
- 扩展/集成层说明：本项不适用，原因：本期无外部系统集成、无缓存/MQ。

**模块清单**

| 模块 | 职责 | 依赖 |
|------|------|------|
| 待办事项模块（todo） | 待办事项的创建与持久化 | MySQL（todo_item 表）、公共组件（ApiResponse / BusinessException / GlobalExceptionHandler） |

### 应用集成架构

```mermaid
flowchart TB
    user[内部用户浏览器]
    subgraph app[orgmgmt 应用]
        WebConsole[TodoController /api/todos]
        CoreServices[TodoService]
        Mapper[TodoItemMapper]
    end
    subgraph middleware[中间件服务]
        DB[(MySQL)]
    end
    user -->|HTTPS oneapi| WebConsole
    WebConsole -->|JVM| CoreServices
    CoreServices -->|JVM| Mapper
    Mapper -->|JDBC| DB
```

**集成关系说明：**

| 调用方 | 被调用方 | 协议 | 接口类型 | 说明 |
|--------|----------|------|----------|------|
| 内部用户浏览器 | TodoController | HTTPS | oneapi REST | 创建待办事项 |
| TodoService | MySQL | JDBC | SQL | 通过 MyBatis-Plus 持久化 |

（无外部系统集成，集成架构与功能架构合并描述。）

### 部署架构

```mermaid
graph TB
    subgraph deployment[部署架构]
        subgraph lbLayer[负载均衡层]
            LB[Nginx/SLB]
        end
        subgraph appLayer[应用层]
            Instance1[orgmgmt 实例A]
            Instance2[orgmgmt 实例B]
        end
        subgraph dataLayer[数据层]
            DBMaster[(MySQL 主库)]
            DBSlave[(MySQL 从库)]
        end
    end
    Client[内部用户] --> LB
    LB --> Instance1
    LB --> Instance2
    Instance1 --> DBMaster
    Instance2 --> DBMaster
    DBMaster -.->|主从同步| DBSlave
```

**部署说明：**
- **负载均衡层**：复用现有 Nginx/SLB。假设：沿用现有部署形态，本期无新增部署单元。
- **应用层**：应用多副本无状态部署，待办创建为普通写库请求，无会话粘性要求。
- **数据层**：复用现有 MySQL 主从架构，新增 `todo_item` 表随迁移脚本发布。

## 3. 数据模型与存储

### 实体清单

| 实体名称 | 实体说明 | 所属模块 | 与其他实体的关系 |
|----------|----------|----------|-----------------|
| TodoItem（待办事项） | 内部用户记录的一条待办，含名称与描述 | 待办事项模块 | 逻辑上多对一关联员工（creator_id → employees.id），应用层关联，不建外键 |

### 实体关系图

```mermaid
erDiagram
    Employee ||--o{ TodoItem : "创建（creator_id 逻辑关联）"
```

**模型说明：**
- TodoItem 通过 `creator_id` 逻辑关联现有 `employees.id`，遵循数据库规范不使用物理外键，关联一致性由应用层保证。
- 缓存/MQ：本项不适用，原因：单表写入、低并发，无需缓存与消息队列。

## 4. 接口设计

### 4.1 oneapi（Web 控制台接口）

| 编号 | 接口名称 | 方法 | 路径 | 模块 |
|------|----------|------|------|------|
| W01 | 新增待办事项 | POST | /api/todos | 待办事项模块 |

### 4.2 OpenAPI（对外接口）

本项不适用，原因：目标用户为内部用户，本期无对外开放接口。

### 4.3 内部接口（Service 层）

| 编号 | 接口名称 | 类 | 方法签名 |
|------|----------|------|----------|
| S01 | 创建待办事项 | TodoService | TodoItemVO create(TodoCreateRequest request) |

### 4.4 集成接口（Integration 层）

本项不适用，原因：本期无外部系统集成。

## 5. 功能模块设计

**全局约定：**
- 错误码格式：`{MODULE}_{SEQ}`，本模块为 `TODO_{SEQ}`。
- 通用出参结构：复用现有 `ApiResponse{code, msg, data}`，成功 code=200。
- 包结构遵循现有平铺惯例：`controller/TodoController`、`service/TodoService` + `service/impl/TodoServiceImpl`、`mapper/TodoItemMapper`、`entity/TodoItem`、`dto/TodoCreateRequest`、`dto/TodoItemVO`。
- 数据库变更随 `src/main/resources/db/migration/` 新增迁移脚本（如 `V2__todo_item.sql`）发布。

### 5.1 待办事项模块

#### 5.1.1 表结构设计

##### 5.1.1.1 todo_item（待办事项表）

| 字段名 | 数据类型 | 约束 | 默认值 | 说明 |
|--------|----------|------|--------|------|
| id | bigint | PK, AUTO_INCREMENT, NOT NULL | - | 系统自增主键 |
| title | varchar(100) | NOT NULL | '' | 事项名称 |
| description | varchar(500) | NOT NULL | '' | 事项描述（选填，空串表示未填写） |
| creator_id | bigint | NOT NULL | 0 | 创建人员工ID（逻辑关联 employees.id） |
| tenant_id | varchar(32) | NOT NULL | 'default' | 租户ID（预留，本期默认 default） |
| status | varchar(20) | NOT NULL | 'active' | 状态：active/completed（本期仅写入 active） |
| version | int | NOT NULL | 0 | 乐观锁版本（预留，与现有表惯例一致） |
| gmt_create | datetime | NOT NULL | CURRENT_TIMESTAMP | 创建时间 |
| gmt_modified | datetime | NOT NULL | CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP | 修改时间 |

**索引：**
- PK: `pk_todo_item` (id)
- IDX: `idx_creator_id` (creator_id) —— 支撑后续「我的待办列表」查询
- IDX: `idx_tenant_id` (tenant_id) —— 预留租户维度查询

##### 5.1.1.2 枚举与常量定义

| 枚举名称 | 取值 | 含义 | 关联字段 |
|----------|------|------|----------|
| TodoStatus | active | 待处理（创建后默认状态） | todo_item.status |
| TodoStatus | completed | 已完成（预留，本期无流转入口） | todo_item.status |

#### 5.1.2 接口详细设计

##### W01 新增待办事项

- **URI**: POST /api/todos
- **描述**: 创建一条待办事项，返回创建结果（含生成的待办ID）。
- **入参**（TodoCreateRequest，JSON Body）:

| 参数名称 | 类型 | 是否必填 | 描述 |
|----------|------|----------|------|
| title | String | 是 | 事项名称，去除首尾空白后非空，长度 ≤100 |
| description | String | 否 | 事项描述，长度 ≤500，未传时落库为空串 |
| creatorId | Long | 视 A02 | 创建人员工ID；若安全上下文已提供身份则由服务端填充，入参不传 |

- **出参**（ApiResponse）:

| 参数名称 | 类型 | 描述 |
|----------|------|------|
| code | int | 结果code，成功为 200 |
| msg | String | 提示信息 |
| data | Object | 业务数据（TodoItemVO） |
| data.id | Long | 待办事项ID |
| data.title | String | 事项名称 |
| data.description | String | 事项描述 |
| data.creatorId | Long | 创建人ID |
| data.status | String | 状态，固定为 active |
| data.gmtCreate | String | 创建时间（yyyy-MM-dd HH:mm:ss） |

- **错误码**:

| 错误码 | 说明 |
|--------|------|
| TODO_001 | 事项名称为空或超长（>100 字符） |
| TODO_002 | 事项描述超长（>500 字符） |
| TODO_003 | 创建人身份缺失或非法（creator_id 不存在于员工表） |
| TODO_500 | 系统异常（DB 写入失败等，由全局异常处理器兜底） |

- **业务规则**: 见 5.1.3.1 业务规则表。

- **请求示例**:
```json
{
  "title": "整理季度述职材料",
  "description": "包含 OKR 复盘与下季度规划",
  "creatorId": 10001
}
```

- **响应示例**:
```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "id": 123,
    "title": "整理季度述职材料",
    "description": "包含 OKR 复盘与下季度规划",
    "creatorId": 10001,
    "status": "active",
    "gmtCreate": "2026-12-18 10:30:00"
  }
}
```

#### 5.1.3 子功能详细设计

##### 5.1.3.1 新增待办事项（F01）

- 处理时序图
```mermaid
sequenceDiagram
    participant C as 内部用户
    participant Ctrl as TodoController
    participant Svc as TodoService
    participant Mapper as TodoItemMapper
    participant DB as MySQL

    C->>+Ctrl: POST /api/todos
    Ctrl->>Ctrl: 参数校验（R01/R02，JSR-303）
    Ctrl->>+Svc: create(request)
    Svc->>Svc: 业务规则校验（R03 创建人合法性）
    Svc->>Svc: 组装 TodoItem（status=active, tenant_id=default）
    Svc->>+Mapper: insert(todoItem)
    Mapper->>+DB: INSERT INTO todo_item
    DB-->>-Mapper: 自增ID
    Mapper-->>-Svc: 返回实体
    Svc-->>-Ctrl: TodoItemVO
    Ctrl-->>-C: ApiResponse{code=200, data=TodoItemVO}
```

**业务规则：**

| 规则编号 | 规则描述 | 校验时机 | 不满足时的处理 |
|----------|----------|----------|--------------|
| R01 | title 去除首尾空白后必须非空且长度 ≤100 | 创建时（入参校验） | 返回错误码 TODO_001，提示「事项名称为空或超长」 |
| R02 | description 长度 ≤500，未传按空串处理 | 创建时（入参校验） | 返回错误码 TODO_002，提示「事项描述超长」 |
| R03 | creator_id 必须对应存在的在职员工 | 创建时（业务校验） | 返回错误码 TODO_003，提示「创建人身份缺失或非法」 |
| R04 | 新建待办 status 固定为 active，tenant_id 固定为 default | 创建时（服务端赋值） | 不适用（服务端控制，外部不可指定） |

**异常场景：**

| 异常场景 | 处理方式 |
|----------|----------|
| 入参 JSON 格式错误 / 缺少必填字段 | 全局异常处理器拦截，返回参数错误提示（复用现有 GlobalExceptionHandler） |
| DB 写入失败（连接异常/死锁） | 事务回滚（单条插入天然原子），返回 TODO_500，记录错误日志 |
| creator_id 对应员工已离职 | 按 R03 处理（仅校验存在性，是否拦截离职员工为待确认项 A02 附属，默认仅校验存在） |

**并发控制（如涉及数据写入）：**
- 并发场景：同一用户短时间重复提交（如双击/网络重试）可能产生重复待办。
- 控制策略：幂等设计——推荐方案：创建接口为自然幂等弱需求场景，采用「客户端防抖 + 服务端接受重复创建」的最简策略（待办重复可由后续删除功能处理）；备选方案：引入幂等键（requestId + uk 索引）或不处理。推荐理由：本期最小闭环仅创建且无删除功能冲突，引入幂等键会增加表唯一索引复杂度，重复创建业务代价低。`version` 字段仅为后续更新操作预留乐观锁能力。

**状态机设计（如实体存在状态字段）：**
```mermaid
stateDiagram-v2
    [*] --> active : 创建待办（F01）
    active --> completed : 完成待办（预留，本期不实现）
    completed --> [*]
```

**状态流转规则：**

| 当前状态 | 目标状态 | 流转条件 | 前置校验 | 触发动作 |
|----------|----------|----------|----------|----------|
| （无） | active | 创建待办成功 | R01/R02/R03 通过 | 无 |
| active | completed | 完成操作（预留，本期无入口） | 本项不适用，原因：本期最小闭环仅创建 | 无 |

**模块自检：**

| 检查项 | 结果 |
|--------|------|
| 完备性对账：F01 ↔ W01/S01 ↔ todo_item 表 ↔ TodoStatus 枚举 | 全部覆盖 |
| 过度设计检查 | 无查询/更新/删除接口；无缓存/MQ；索引仅 2 个普通索引；version/tenant_id 为规范与扩展预留，已标注 |

（本期仅一个模块，无跨模块调用链，跨模块时序图不适用。）

## 6. 非功能性需求设计

### 6.1 高可用性
应用多副本无状态部署，待办创建仅依赖 MySQL 主库；DB 不可用时创建接口失败并返回 TODO_500，不影响组织架构既有读功能。无第三方依赖，无需降级开关。

### 6.2 可扩展性
应用层无状态，可水平扩容；`todo_item` 单表数据量预估低（内部用户日常待办），两年内远低于 500w 行分表阈值；`status`、`tenant_id`、`version` 字段预留支撑后续完成/删除/多租户扩展，表结构无需破坏性变更。

### 6.3 稳定性/可靠性
创建接口 QPS 预期极低，无需限流；单条 INSERT 天然事务原子，无多表写入一致性问题；边界场景（空名称、超长输入）由参数校验前置拦截。

### 6.4 安全性设计
#### 6.4.1 账户系统方案
复用应用现有 Spring Security 配置（SecurityConfig），不新实现登录/注册。创建人身份来源见假设 A02。
#### 6.4.2 授权&访问控制
##### 6.4.2.1 是否实现水平权限检查
本期仅创建操作。按假设 A02 过渡方案，当前无统一登录身份体系，创建人身份由入参显式传入 creatorId，服务端仅校验其存在性（R03），未与登录身份绑定，存在水平越权写隐患（已登记跟踪）；待统一身份体系落地后，creatorId 改由服务端从安全上下文填充并移除该入参。后续查询/操作类接口上线时必须补齐水平权限校验（creator_id 匹配当前用户）。
##### 6.4.2.2 是否实现垂直权限检查
不涉及角色差异化授权，原因：待办创建为全体内部用户通用能力，无角色区分。
##### 6.4.2.3 是否检查登录态
/api/todos 纳入现有安全拦截体系，不加入白名单。假设：现有 SecurityConfig 对 /api/** 已做统一认证拦截，待实现时核对确认。
#### 6.4.3 数据防护方案
##### 6.4.3.1 是否对敏感数据加密存储
本项不适用，原因：待办名称/描述为普通业务文本，无身份证、银行卡等敏感数据。
##### 6.4.3.2 是否对敏感数据展示进行脱敏
本项不适用，原因：本期无查询/展示接口；日志打印待办内容属普通业务数据，不涉及敏感信息。

### 6.5 监控/统计/日志/告警
- 关键埋点：创建接口的调用量、成功率、处理耗时、TODO_001/002/003 业务失败计数。
- 日志：创建成功打印 info 日志（todoId、creatorId）；失败打印 warn/error 日志（含错误码），不打印完整请求体大字段。
- 告警：DB 写入失败率异常（复用应用现有告警通道）。

## 7. 变更三板斧

### 7.1 可监控
- 服务埋点：TodoController.create 记录调用方（creatorId）、处理结果（成功/错误码）、处理耗时。
- 三方服务埋点：本项不适用，原因：本期无三方服务调用，仅 MySQL（由现有数据源监控覆盖）。

### 7.2 可灰度
推荐方案：随应用常规发布，按应用实例分批滚动发布即可；备选方案：按租户尾号灰度（tenant_id 已预留）。推荐理由：本期为纯新增接口 + 新增表，不影响既有功能调用方，无需按租户灰度引流。

### 7.3 可应急
- 应急开关：在 SecurityConfig/拦截层支持将 /api/todos 临时下线（返回服务不可用），秒级生效，不影响组织架构模块。
- 回滚兜底：应用发布包回滚即可；`todo_item` 为新增表，回滚后残留表对旧版本无影响（旧代码不引用该表），无需数据回滚；无上下游依赖，不存在回滚兼容性问题。

---

## 附：Step 9 方案检查结果

| 检查项 | 结果 | 说明 |
|--------|------|------|
| 模块划分合理性检查 | 通过 | todo 模块单一职责，与组织模块无依赖，无循环依赖 |
| 依赖关系合理性 | 通过 | 仅依赖 MySQL，DB 异常时仅创建功能不可用并明确报错 |
| 单点问题检查（部署层面） | 通过 | 应用多副本 + MySQL 主从，无新增单点 |
| 表模型设计范式检查 | 通过 | 满足第三范式；creator_id 逻辑关联不建外键符合规范 |
| 隐私安全检查 | 通过 | 无敏感字段；后续查询接口需脱敏与水平权限（已标注） |
| 兼容性检查（接口） | 通过 | 纯新增接口，无旧调用方 |
| 兼容性检查（表） | 通过 | 纯新增表，旧版本不引用 |
| 数据迁移检查 | 通过 | 新增表无初始化数据需求；迁移脚本随发布执行 |
| 一致性检查（功能点） | 通过 | F01 在 5.1.3.1 有对应设计 |
| 一致性检查（表） | 通过 | TodoItem 实体在 5.1.1.1 有完整表结构 |
| 一致性检查（接口） | 通过 | W01/S01 在 5.1.2 有详细定义 |
| 一致性检查（枚举） | 通过 | TodoStatus 取值与 todo_item.status 字段说明一致 |
| 状态机完整性检查 | 通过 | status 字段有状态机图，无孤岛状态（completed 标注为预留） |
| 并发风险检查 | 通过 | 重复提交风险已识别，给出幂等多方案对比并采纳最简策略 |
| 单点问题检查（定时任务层面） | 不适用 | 本期无定时任务 |
| 非功能性设计可行性检查 | 通过 | 均复用现有基础设施，无新增中间件 |
| 变更三板斧（可监控） | 通过 | 埋点点位明确，依托现有日志/告警通道 |
| 变更三板斧（可灰度） | 通过 | 滚动发布方案已给对比与推荐理由 |
| 变更三板斧（可应急） | 通过 | 接口下线开关 + 发布包回滚，无上下游兼容问题 |
