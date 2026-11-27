# todo-app 待办事项应用

内部用户日常待办记录，本期最小闭环：**新增待办事项（仅创建）**。
对应系分：`.agents/20261127-目标_帮助用户记录日常待办事项_核心功能/design.md`。

## 技术栈

Node.js (>=18) + TypeScript + Express + mysql2（MySQL 连接池 + 参数化 SQL）。

## 本地启动

```bash
# 1. 初始化数据库
mysql -h <host> -u <user> -p < sql/init.sql

# 2. 安装依赖并构建
npm install
npm run build

# 3. 配置环境变量（示例）
export TODO_DB_HOST=127.0.0.1
export TODO_DB_PORT=3306
export TODO_DB_USER=root
export TODO_DB_PASSWORD=your_password
export TODO_DB_NAME=todo_app
# 功能开关（可选，默认全量放开）：应急关闭置 false；灰度如 1,3,5（工号尾号）
export TODO_CREATE_ENABLED=true
export TODO_GRAYSCALE_TAIL_DIGITS=

# 4. 启动
npm start
```

## 接口示例

```bash
# 登录态由内部网关 SSO 认证后经 x-user-id 透传（本地联调用该头模拟）
curl -X POST http://127.0.0.1:3000/api/todos \
  -H 'Content-Type: application/json' \
  -H 'x-user-id: 012345' \
  -d '{"name":"周三前输出评审材料","description":"包含竞品对比与预算测算"}'
```

响应：`{"code":"OK","msg":"SUCCESS","data":{"id":10001,"name":"周三前输出评审材料","description":"包含竞品对比与预算测算","creatorId":"012345","gmtCreate":"2026-11-27T02:30:00.000Z"}}`

## 错误码

| 错误码 | 说明 |
|--------|------|
| TODO_001 | 参数不合法（名称为空/超长、描述超长、非法请求体） |
| TODO_002 | 系统繁忙，请稍后重试（写库失败等系统异常） |
| TODO_003 | 未登录或登录态失效 |
| TODO_004 | 功能未开放（灰度未命中/应急开关关闭） |
| COMMON_001 | 接口不存在 |

## 测试与构建

```bash
npm run build   # 产物输出 dist/
npm test        # 编译并执行全部单元测试（失败退出码非 0）
```
