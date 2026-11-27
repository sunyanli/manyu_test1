# 待办事项（F01 新增待办）编码实现报告

> **文档元信息**
>
> | 项目 | 内容 |
> |------|------|
> | 文档版本 | v1.0 |
> | 作者 | AiWork（编码实现节点） |
> | 创建日期 | 2026-11-27 |
> | 系分来源 | ./design.md |
> | 技术栈 | Node.js ≥18 + TypeScript + Express + mysql2（按系分 2.1 选型；仓库无 Java 工程，Java 规范以语言无关条款适配落地） |

## 模块进度追踪

| 序号 | 模块 | READ | TEST | IMPL | CHECK | DOCS | 状态 |
|:----:|------|:----:|:----:|:----:|:-----:|:----:|------|
| 1 | common（公共基础） | ✅ | ✅ | ✅ | ✅ | ✅ | 已完成 |
| 2 | todo（待办事项） | ✅ | ✅ | ✅ | ✅ | ✅ | 已完成 |

## 各阶段产出摘要

### READ
- 读取 design.md 全量；加载技能规约：unit-testing.md（必读）、naming.md、exception-logging.md、mysql.md。
- 仓库探查：纯 TS/Node 工程、无 SSOT.md、无测试框架（对齐手写断言惯例）、环境无 node 运行时。

### TEST（TDD 先行）
- `todo-app/tests/support/test-utils.ts`：轻量测试工具（AAA、断言抛错、失败退出码非 0）。
- `todo-app/tests/common/feature-toggle.test.ts`：8 用例。
- `todo-app/tests/todo/todo.validator.test.ts`：14 用例。
- `todo-app/tests/todo/todo.service.test.ts`：6 用例。
- 覆盖摘要：被测对象 validateCreateTodo / TodoService.createTodo / 功能开关；场景：正常路径 ✓、参数校验 ✓、异常处理 ✓、边界值（64/2000）✓、R04 注入与伪造字段忽略 ✓、应急/灰度开关 ✓。合计 28 用例。

### IMPL（17 个新文件）
| 层 | 文件 |
|----|------|
| 脚手架 | package.json、tsconfig.json、tsconfig.test.json、.gitignore、README.md、sql/init.sql |
| common | constants.ts、config.ts、errors.ts、response.ts、logger.ts、trace.ts、auth-middleware.ts、feature-toggle.ts、db.ts |
| todo | todo.types.ts、todo.validator.ts、todo.repository.ts、todo.service.ts、todo.controller.ts |
| 组装 | app.ts、index.ts |

关键实现点：
- W01 `POST /api/todos`：登录态拦截（网关 SSO 透传 `x-user-id`，缺失 TODO_003）→ 请求体 ≤64KB → R01~R03 校验 → R04 creatorId 服务端注入（忽略前端）→ 参数化 INSERT + 按 id 回查（gmt_create 由 DB 默认值维护）→ 统一出参 `{code,msg,data}`。
- 全局兜底：非法/超大 JSON → TODO_001；BizError 原样输出；其余异常 → TODO_002 + traceId 结构化日志，不泄露堆栈；写库失败不自动重试。
- 变更三板斧落地：`TODO_CREATE_ENABLED` 应急一键关闭；`TODO_GRAYSCALE_TAIL_DIGITS` 工号尾号灰度（未命中 TODO_004）；埋点事件 `todo.create`（结果/耗时/错误码）。

### CHECK
L1 静态检查：命名（大驼峰类/小驼峰方法/全大写常量）✅；错误码 {MODULE}_{SEQ} 统一 ✅；日志结构化 + 文本截断、异常含堆栈不外泄 ✅；SQL 全参数化 ✅；输入校验前置+复核 ✅；MySQL 建表三字段/datetime/utf8mb4/仅主键索引 ✅；单测 28 用例覆盖四类场景 ✅。
L2 动态验证：⚠️ 环境无 node/npm/tsc（已探测确认），按降级协议切换静态审查；静态审查已修复 6 处问题（重复导入、未使用导入、空片段误判尾号 0、charset 配置歧义、类型定义重复、笔误符号）。
待人工验证（具备 Node ≥18 环境后执行）：

```bash
cd todo-app
npm install
npm run build
npm test
# 联调：mysql -h <host> -u <user> -p < sql/init.sql 后按 README.md 配置环境变量并 npm start
```

### DOCS
- 架构文档：新建 `docs/ARCHITECTURE.md`（模块边界/配置分层/错误处理/安全约束/测试策略）。
- 模块文档：新建 `docs/modules/common/README.md`、`docs/modules/todo/README.md`。
- 编码报告：本文件。

## 变更文件清单

```
todo-app/
├── .gitignore
├── README.md
├── package.json
├── tsconfig.json
├── tsconfig.test.json
├── sql/init.sql
├── src/
│   ├── app.ts
│   ├── index.ts
│   ├── common/
│   │   ├── auth-middleware.ts
│   │   ├── config.ts
│   │   ├── constants.ts
│   │   ├── db.ts
│   │   ├── errors.ts
│   │   ├── feature-toggle.ts
│   │   ├── logger.ts
│   │   ├── response.ts
│   │   └── trace.ts
│   └── todo/
│       ├── todo.controller.ts
│       ├── todo.repository.ts
│       ├── todo.service.ts
│       ├── todo.types.ts
│       └── todo.validator.ts
└── tests/
    ├── run-all.ts
    ├── common/feature-toggle.test.ts
    ├── support/test-utils.ts
    └── todo/
        ├── todo.service.test.ts
        └── todo.validator.test.ts
docs/
├── ARCHITECTURE.md
└── modules/
    ├── common/README.md
    └── todo/README.md
```

## 编码阶段补充决策（相对系分的落地细化）

| 编号 | 决策 | 理由 |
|------|------|------|
| C01 | 登录态经内部网关透传头 `x-user-id` 获取 | 系分 A01 复用 SSO 不自实现登录；服务端仅读网关认证后的透传标识 |
| C02 | S01 签名落地为 `createTodo(cmd, creatorId)` | 登录态由 Controller 解析后显式传入，保持 Service 无会话依赖、可单测；语义等价 R04 |
| C03 | 新增错误码 TODO_004（功能未开放） | 系分 7.2/7.3 要求灰度未命中/应急关闭返回友好提示，错误码格式遵循 5.0 约定 |
| C04 | 新增 COMMON_001（接口不存在） | 404 兜底统一出参；模块映射表已含 COMMON 模块码 |
| C05 | DTO gmtCreate 输出 UTC ISO 8601（`Z` 后缀） | 系分要求 ISO 8601，示例 +08:00 仅为格式示例；采用标准 toISOString 无歧义 |
| C06 | OUTPUT_FILE 未指定，取本阶段目录 impl.md | 遵循任务目录既有 design.md 同级惯例 |

## 遗留风险与建议

| 项 | 说明 | 建议 |
|----|------|------|
| 动态验证未执行 | 当前环境无 Node 运行时，编译与 28 个单测未实际运行 | 具备环境后执行上方待人工验证命令 |
| 表创建脚本未在真实 MySQL 执行 | init.sql 为静态产出 | 联调环境执行并核对表结构 |
| 描述字段 XSS | R06 原文存储，服务端不做转义 | 展示端（后续迭代页面）必须 HTML 转义 |
