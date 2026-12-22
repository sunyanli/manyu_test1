# 个人空间-新增待办事项 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在现有 React 单页应用中新增「个人空间」页面，支持内部用户录入事项名称与描述并创建待办事项（最小闭环：仅创建）。

**Architecture:** 沿用现有 `AlgorithmDashboard` 的 Tab 挂载模式（`tabs` 数组 + `activeTab` 条件渲染），将共享请求工具（`API_BASE` / `getUserId` / `apiFetch`）从组件文件提取到独立模块 `src/api/apiClient.js`；新增 `src/api/todoApi.js` 封装 `POST /api/todos`；新增 `src/components/PersonalSpaceTab.js` 渲染表单与创建反馈。后端服务不在本仓库范围内，前端对接口失败做优雅降级（统一 `{ code, msg }` 提示）。

**Tech Stack:** React 18（`react@^18.2.0`）、Create React App（`react-scripts@5.0.1`，内置 jest 27 + jsdom 测试链）、@testing-library/react@^13.4.0（唯一新增 devDependency）。

## Global Constraints

- 运行时依赖版本保持现状：`react@^18.2.0`、`react-dom@^18.2.0`、`react-scripts@5.0.1`，不做升级。
- 新增依赖仅允许 `@testing-library/react@^13.4.0`（devDependency）；禁止引入其他运行时或开发依赖。
- API 契约（前端侧固定）：`POST http://localhost:8080/api/todos`；请求头 `X-User-Id: <localStorage.userId 或 'anonymous'>`、`Content-Type: application/json`；请求体 `{ "name": string, "description": string }`；响应 `{ "code": "SUCCESS" | "ERROR", "msg": string, "data"?: { "id": any, "name": string, "description": string, "createdAt"?: string } }`（与现有 `/api/algorithm/*`、`/api/report/*` 的 `{code, msg, data}` 约定一致）。
- 校验规则：事项名称必填（trim 后非空）且 ≤100 字符；描述选填且 ≤500 字符；校验失败不发请求。
- 范围（YAGNI）：仅实现「创建」。不做列表、编辑、删除、完成状态、分页；后端接口实现不在本仓库范围。
- 现有三个 Tab（`helloworld` / `hash` / `bubbleSort`）与 `ReportPanel` 的行为保持不变；提取 `apiClient` 属纯等价重构。
- UI 文案使用中文；样式沿用仓库内联 style 惯例（不引入 CSS 文件/框架）。
- 验证环境前置：Node.js ≥ 16 与 npm（生成本计划的环境已探测确认无 node/npm，本计划的命令须在具备 Node 环境的执行节点运行；若执行节点同样缺失，按降级协议改为静态代码审查，见文末「验证与降级」）。
- 首次跑测试前必须执行一次 `npm install`（会同时生成 `package-lock.json`，应一并提交）。
- 所有测试命令使用 `CI=true npm test -- --watchAll=false --runTestsByPath <file>` 形式，避免 watch 模式阻塞。

## File Structure

| 文件 | 职责 | 动作 |
| --- | --- | --- |
| `src/api/apiClient.js` | 统一出口地址 `API_BASE`、用户标识 `getUserId`、带 `X-User-Id` 的 `apiFetch` | 新建（自 `AlgorithmDashboard.js` 等价提取） |
| `src/api/apiClient.test.js` | `apiFetch` 请求头/透传行为测试 | 新建 |
| `src/api/todoApi.js` | `createTodo`：校验 + `POST /api/todos` + 统一错误结构 | 新建 |
| `src/api/todoApi.test.js` | `createTodo` 校验/成功/网络异常测试 | 新建 |
| `src/components/PersonalSpaceTab.js` | 「个人空间」表单组件（名称 + 描述 + 提交 + 反馈） | 新建 |
| `src/components/PersonalSpaceTab.test.js` | 表单渲染/校验/提交/失败反馈测试 | 新建 |
| `src/AlgorithmDashboard.js` | 删除本地 `API_BASE`/`getUserId`/`apiFetch`，改为 import；tabs 数组与条件渲染挂新 Tab | 修改（`src/AlgorithmDashboard.js:1-18`、`:292-296`、`:325-327`） |
| `src/AlgorithmDashboard.test.js` | 主页面 Tab 导航测试（mock echarts 与 fetch） | 新建 |
| `package.json` | 增加 `test` 脚本与 `@testing-library/react` devDependency | 修改（scripts/devDependencies 段） |

---

### Task 1: 提取共享 API 客户端并搭建测试链

**Files:**
- Create: `src/api/apiClient.js`
- Create: `src/api/apiClient.test.js`
- Modify: `package.json`（scripts、devDependencies）
- Modify: `src/AlgorithmDashboard.js:1-18`（删除本地定义，改为 import）

**Interfaces:**
- Consumes: 无（首个任务）。
- Produces（后续所有任务依赖，自 `src/api/apiClient.js` 命名导出）:
  - `API_BASE: string`（值 `'http://localhost:8080'`）
  - `getUserId(): string`
  - `apiFetch(url: string, options?: { method?: string, headers?: object, body?: string }): Promise<Response>`

- [ ] **Step 1: 修改 `package.json`，增加测试脚本与测试库**

将 `package.json` 的 `scripts` 段与依赖段改为（其余字段不动）：

```json
{
  "name": "algorithm-dashboard",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "5.0.1",
    "echarts": "^5.5.0",
    "echarts-for-react": "^3.0.2"
  },
  "devDependencies": {
    "@testing-library/react": "^13.4.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test"
  },
  "browserslist": {
    "production": [">0.2%", "not dead", "not op_mini all"],
    "development": ["last 1 chrome version", "last 1 firefox version", "last 1 safari version"]
  }
}
```

- [ ] **Step 2: 写失败测试 `src/api/apiClient.test.js`**

```js
import { API_BASE, apiFetch } from './apiClient';

describe('apiFetch', () => {
  const originalFetch = global.fetch;
  afterEach(() => {
    global.fetch = originalFetch;
    localStorage.removeItem('userId');
  });

  test('自动附加 X-User-Id 请求头并透传 method/body/headers', async () => {
    localStorage.setItem('userId', 'u-001');
    const fetchMock = jest.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve({ code: 'SUCCESS' }) })
    );
    global.fetch = fetchMock;

    await apiFetch(`${API_BASE}/api/demo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ a: 1 }),
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/api/demo');
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"a":1}');
    expect(init.headers['X-User-Id']).toBe('u-001');
    expect(init.headers['Content-Type']).toBe('application/json');
  });

  test('未登录用户使用 anonymous 默认标识', async () => {
    const fetchMock = jest.fn(() => Promise.resolve({ ok: true }));
    global.fetch = fetchMock;

    await apiFetch(`${API_BASE}/api/demo`);

    expect(fetchMock.mock.calls[0][1].headers['X-User-Id']).toBe('anonymous');
  });
});
```

- [ ] **Step 3: 安装依赖并运行测试，确认失败**

Run: `npm install && CI=true npm test -- --watchAll=false --runTestsByPath src/api/apiClient.test.js`
Expected: FAIL，报错 `Cannot find module './apiClient' from 'src/api/apiClient.test.js'`（模块尚未创建）。

- [ ] **Step 4: 实现 `src/api/apiClient.js`（等价提取自 `AlgorithmDashboard.js:4-18`）**

```js
// 共享 API 客户端：统一出口地址、用户标识与请求头
export const API_BASE = 'http://localhost:8080';

/** 获取当前用户 ID（从 SSO 或登录态获取，此处使用默认值） */
export function getUserId() {
  return localStorage.getItem('userId') || 'anonymous';
}

/** 带 X-User-Id 头的 fetch 封装 */
export function apiFetch(url, options) {
  const headers = {
    'X-User-Id': getUserId(),
    ...(options && options.headers),
  };
  return fetch(url, { ...options, headers });
}
```

- [ ] **Step 5: 修改 `src/AlgorithmDashboard.js`，删除本地定义改为 import**

将文件开头 1-18 行：

```js
import React, { useState, useEffect, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';

const API_BASE = 'http://localhost:8080';

/** 获取当前用户 ID（从 SSO 或登录态获取，此处使用默认值） */
function getUserId() {
  return localStorage.getItem('userId') || 'anonymous';
}

/** 带 X-User-Id 头的 fetch 封装 */
function apiFetch(url, options) {
  const headers = {
    'X-User-Id': getUserId(),
    ...(options && options.headers),
  };
  return fetch(url, { ...options, headers });
}
```

替换为：

```js
import React, { useState, useEffect, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';
import { API_BASE, apiFetch } from './api/apiClient';
```

（`getUserId` 在 `AlgorithmDashboard.js` 中无直接调用点，不导入。）

- [ ] **Step 6: 运行测试，确认通过**

Run: `CI=true npm test -- --watchAll=false --runTestsByPath src/api/apiClient.test.js`
Expected: PASS，2 个用例全部通过（`2 passed, 2 total`）。

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json src/api/apiClient.js src/api/apiClient.test.js src/AlgorithmDashboard.js
git commit -m "refactor: 提取共享 API 客户端模块并搭建测试链"
```

---

### Task 2: 待办创建 API 封装 `createTodo`

**Files:**
- Create: `src/api/todoApi.js`
- Test: `src/api/todoApi.test.js`

**Interfaces:**
- Consumes: `src/api/apiClient.js` 的 `API_BASE`、`apiFetch`（签名见 Task 1）。
- Produces（Task 3 依赖，自 `src/api/todoApi.js` 命名导出）:
  - `createTodo({ name: string, description?: string }): Promise<TodoResult>`
  - `TodoResult = { code: 'SUCCESS' | 'ERROR', msg: string, data?: { id: any, name: string, description: string, createdAt?: string } }`
  - 语义：本地校验失败或网络/后端异常时返回 `{ code: 'ERROR', msg: <原因> }`，不抛异常。

- [ ] **Step 1: 写失败测试 `src/api/todoApi.test.js`**

```js
import { createTodo } from './todoApi';

const okResponse = (body) => ({
  ok: true,
  json: () => Promise.resolve(body),
});

describe('createTodo', () => {
  const originalFetch = global.fetch;
  afterEach(() => {
    global.fetch = originalFetch;
    localStorage.removeItem('userId');
  });

  test('名称为空（含纯空格）时不发请求并返回校验错误', async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock;

    const result = await createTodo({ name: '   ', description: 'x' });

    expect(result).toEqual({ code: 'ERROR', msg: '请输入事项名称' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('名称超过 100 字符返回长度校验错误且不发请求', async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock;

    const result = await createTodo({ name: 'a'.repeat(101) });

    expect(result.code).toBe('ERROR');
    expect(result.msg).toContain('100');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('成功创建：POST /api/todos 携带 JSON 请求体与 X-User-Id，返回后端响应（前后空格被裁剪）', async () => {
    localStorage.setItem('userId', 'u-002');
    const fetchMock = jest.fn(() =>
      okResponse({
        code: 'SUCCESS',
        msg: '创建成功',
        data: { id: 1, name: '写周报', description: '周五前', createdAt: '2026-12-22T10:00:00Z' },
      })
    );
    global.fetch = fetchMock;

    const result = await createTodo({ name: ' 写周报 ', description: ' 周五前 ' });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/api/todos');
    expect(init.method).toBe('POST');
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(init.headers['X-User-Id']).toBe('u-002');
    expect(JSON.parse(init.body)).toEqual({ name: '写周报', description: '周五前' });
    expect(result).toEqual({
      code: 'SUCCESS',
      msg: '创建成功',
      data: { id: 1, name: '写周报', description: '周五前', createdAt: '2026-12-22T10:00:00Z' },
    });
  });

  test('描述缺省时按空字符串提交', async () => {
    const fetchMock = jest.fn(() => okResponse({ code: 'SUCCESS', msg: '创建成功', data: { id: 2 } }));
    global.fetch = fetchMock;

    await createTodo({ name: '买牛奶' });

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ name: '买牛奶', description: '' });
  });

  test('网络异常时返回统一错误结构，不抛异常', async () => {
    global.fetch = jest.fn(() => Promise.reject(new Error('network down')));

    const result = await createTodo({ name: '买牛奶' });

    expect(result).toEqual({ code: 'ERROR', msg: '请求失败' });
  });
});
```

- [ ] **Step 2: 运行测试，确认失败**

Run: `CI=true npm test -- --watchAll=false --runTestsByPath src/api/todoApi.test.js`
Expected: FAIL，报错 `Cannot find module './todoApi' from 'src/api/todoApi.test.js'`。

- [ ] **Step 3: 实现 `src/api/todoApi.js`**

```js
import { API_BASE, apiFetch } from './apiClient';

const NAME_MAX = 100;
const DESCRIPTION_MAX = 500;

/**
 * 新增待办事项（最小闭环：仅创建）。
 * @param {{ name: string, description?: string }} todo
 * @returns {Promise<{code: string, msg: string, data?: any}>}
 *   成功：后端响应 { code: 'SUCCESS', msg: '创建成功', data: {...} }；
 *   失败：{ code: 'ERROR', msg: <原因> }（本地校验失败或网络/后端异常，不抛异常）。
 */
export async function createTodo({ name, description = '' }) {
  const trimmedName = (name || '').trim();
  const trimmedDescription = (description || '').trim();

  if (!trimmedName) {
    return { code: 'ERROR', msg: '请输入事项名称' };
  }
  if (trimmedName.length > NAME_MAX) {
    return { code: 'ERROR', msg: `事项名称不能超过 ${NAME_MAX} 个字符` };
  }
  if (trimmedDescription.length > DESCRIPTION_MAX) {
    return { code: 'ERROR', msg: `描述不能超过 ${DESCRIPTION_MAX} 个字符` };
  }

  try {
    const res = await apiFetch(`${API_BASE}/api/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: trimmedName, description: trimmedDescription }),
    });
    return await res.json();
  } catch (e) {
    return { code: 'ERROR', msg: '请求失败' };
  }
}
```

- [ ] **Step 4: 运行测试，确认通过**

Run: `CI=true npm test -- --watchAll=false --runTestsByPath src/api/todoApi.test.js`
Expected: PASS，5 个用例全部通过。

- [ ] **Step 5: Commit**

```bash
git add src/api/todoApi.js src/api/todoApi.test.js
git commit -m "feat: 新增待办创建 API 封装 createTodo"
```

---

### Task 3: 「个人空间」表单组件 `PersonalSpaceTab`

**Files:**
- Create: `src/components/PersonalSpaceTab.js`
- Test: `src/components/PersonalSpaceTab.test.js`

**Interfaces:**
- Consumes: `src/api/todoApi.js` 的 `createTodo({ name, description })`（签名见 Task 2，返回 `TodoResult`，不抛异常）。
- Produces（Task 4 依赖）: `src/components/PersonalSpaceTab.js` 默认导出 React 函数组件 `PersonalSpaceTab()`，无 props；DOM 约定：标题文本 `新增待办事项`、label/input 通过 `htmlFor`/`id` 关联（`todo-name`、`todo-description`）、提交按钮文本 `创建待办`（loading 时 `提交中...`）、反馈区 `data-testid="todo-result"`。

- [ ] **Step 1: 写失败测试 `src/components/PersonalSpaceTab.test.js`**

```js
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import PersonalSpaceTab from './PersonalSpaceTab';

describe('PersonalSpaceTab 新增待办事项', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    localStorage.removeItem('userId');
  });

  test('渲染名称、描述输入框与创建按钮', () => {
    render(<PersonalSpaceTab />);
    expect(screen.getByLabelText(/事项名称/).value).toBe('');
    expect(screen.getByLabelText(/描述/).value).toBe('');
    expect(screen.getByRole('button', { name: '创建待办' })).toBeTruthy();
    expect(screen.getByText('新增待办事项')).toBeTruthy();
  });

  test('名称为空提交时展示校验提示且不请求后端', async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock;
    render(<PersonalSpaceTab />);

    fireEvent.click(screen.getByRole('button', { name: '创建待办' }));

    await waitFor(() => expect(screen.getByTestId('todo-result')).toBeTruthy());
    expect(screen.getByTestId('todo-result').textContent).toContain('请输入事项名称');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('填写名称与描述后提交成功：展示成功提示与 ID，并清空表单', async () => {
    localStorage.setItem('userId', 'u-100');
    const fetchMock = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            code: 'SUCCESS',
            msg: '创建成功',
            data: { id: 42, name: '写周报', description: '周五前' },
          }),
      })
    );
    global.fetch = fetchMock;
    render(<PersonalSpaceTab />);

    fireEvent.change(screen.getByLabelText(/事项名称/), { target: { value: '写周报' } });
    fireEvent.change(screen.getByLabelText(/描述/), { target: { value: '周五前' } });
    fireEvent.click(screen.getByRole('button', { name: '创建待办' }));

    await waitFor(() =>
      expect(screen.getByTestId('todo-result').textContent).toContain('创建成功')
    );
    expect(screen.getByTestId('todo-result').textContent).toContain('42');
    expect(screen.getByLabelText(/事项名称/).value).toBe('');
    expect(screen.getByLabelText(/描述/).value).toBe('');
    expect(fetchMock.mock.calls[0][1].body).toBe(
      JSON.stringify({ name: '写周报', description: '周五前' })
    );
  });

  test('后端不可用时展示失败提示且保留表单内容', async () => {
    global.fetch = jest.fn(() => Promise.reject(new Error('backend down')));
    render(<PersonalSpaceTab />);

    fireEvent.change(screen.getByLabelText(/事项名称/), { target: { value: '买牛奶' } });
    fireEvent.click(screen.getByRole('button', { name: '创建待办' }));

    await waitFor(() =>
      expect(screen.getByTestId('todo-result').textContent).toContain('请求失败')
    );
    expect(screen.getByLabelText(/事项名称/).value).toBe('买牛奶');
  });
});
```

- [ ] **Step 2: 运行测试，确认失败**

Run: `CI=true npm test -- --watchAll=false --runTestsByPath src/components/PersonalSpaceTab.test.js`
Expected: FAIL，报错 `Cannot find module './PersonalSpaceTab' from 'src/components/PersonalSpaceTab.test.js'`。

- [ ] **Step 3: 实现 `src/components/PersonalSpaceTab.js`**

```js
import React, { useState } from 'react';
import { createTodo } from '../api/todoApi';

const formLabelStyle = {
  display: 'block',
  marginBottom: 4,
  fontSize: 14,
  color: '#333',
};

const nameInputStyle = {
  padding: '8px 12px',
  border: '1px solid #d9d9d9',
  borderRadius: 4,
  fontSize: 14,
  width: 320,
  marginBottom: 12,
  boxSizing: 'border-box',
};

const descTextareaStyle = {
  padding: '8px 12px',
  border: '1px solid #d9d9d9',
  borderRadius: 4,
  fontSize: 14,
  width: '100%',
  maxWidth: 480,
  height: 96,
  marginBottom: 12,
  boxSizing: 'border-box',
  display: 'block',
};

const submitBtnStyle = {
  padding: '8px 20px',
  border: 'none',
  borderRadius: 4,
  background: '#1890ff',
  color: '#fff',
  cursor: 'pointer',
  fontSize: 14,
};

const feedbackStyle = {
  marginTop: 16,
  padding: 12,
  borderRadius: 4,
  fontSize: 13,
};

/** 个人空间：新增待办事项（最小闭环：仅创建） */
export default function PersonalSpaceTab() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    const res = await createTodo({ name, description });
    setResult(res);
    if (res.code === 'SUCCESS') {
      setName('');
      setDescription('');
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>🧡 个人空间</h2>
      <h3>新增待办事项</h3>
      <form onSubmit={handleSubmit} style={{ maxWidth: 480 }}>
        <label htmlFor="todo-name" style={formLabelStyle}>事项名称（必填）</label>
        <input
          id="todo-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="例如：整理本月报销"
          style={nameInputStyle}
        />
        <label htmlFor="todo-description" style={formLabelStyle}>描述（选填）</label>
        <textarea
          id="todo-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="补充说明、截止时间等"
          style={descTextareaStyle}
        />
        <button type="submit" disabled={loading} style={submitBtnStyle}>
          {loading ? '提交中...' : '创建待办'}
        </button>
      </form>
      {result && (
        <div
          data-testid="todo-result"
          style={{
            ...feedbackStyle,
            background: result.code === 'SUCCESS' ? '#f6ffed' : '#fff2f0',
            color: result.code === 'SUCCESS' ? '#389e0d' : '#cf1322',
          }}
        >
          {result.code === 'SUCCESS' ? '✅ ' : '❌ '}
          {result.msg}
          {result.data && result.data.id != null ? `（ID: ${result.data.id}）` : ''}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: 运行测试，确认通过**

Run: `CI=true npm test -- --watchAll=false --runTestsByPath src/components/PersonalSpaceTab.test.js`
Expected: PASS，4 个用例全部通过。

- [ ] **Step 5: Commit**

```bash
git add src/components/PersonalSpaceTab.js src/components/PersonalSpaceTab.test.js
git commit -m "feat: 个人空间新增待办事项表单组件"
```

---

### Task 4: 挂载「个人空间」Tab 到主页面

**Files:**
- Modify: `src/AlgorithmDashboard.js`（import 区 `:3` 附近、`tabs` 数组 `:292-296`、Tab 条件渲染区 `:325-327`）
- Test: `src/AlgorithmDashboard.test.js`

**Interfaces:**
- Consumes: `src/components/PersonalSpaceTab.js` 的默认导出组件 `PersonalSpaceTab`（无 props，DOM 约定见 Task 3）。
- Produces: 无（终端任务）。

- [ ] **Step 1: 写失败测试 `src/AlgorithmDashboard.test.js`**

```js
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import AlgorithmDashboard from './AlgorithmDashboard';

// jsdom 无 canvas，echarts 无法初始化：mock 图表组件
jest.mock('echarts-for-react', () => () => <div data-testid="mock-chart" />);

describe('AlgorithmDashboard 页面导航', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test('点击「个人空间」Tab 后展示新增待办事项表单', () => {
    // ReportPanel 挂载即请求，mock fetch 防止真实网络调用
    global.fetch = jest.fn(() =>
      Promise.resolve({ json: () => Promise.resolve({ code: 'SUCCESS', msg: 'ok', data: null }) })
    );
    render(<AlgorithmDashboard />);

    fireEvent.click(screen.getByRole('button', { name: '个人空间' }));

    expect(screen.getByText('新增待办事项')).toBeTruthy();
    expect(screen.getByLabelText(/事项名称/)).toBeTruthy();
    expect(screen.getByRole('button', { name: '创建待办' })).toBeTruthy();
  });
});
```

- [ ] **Step 2: 运行测试，确认失败**

Run: `CI=true npm test -- --watchAll=false --runTestsByPath src/AlgorithmDashboard.test.js`
Expected: FAIL，报错 `Unable to find an accessible element with the role "button" and name "个人空间"`（Tab 尚未挂载）。

- [ ] **Step 3: 修改 `src/AlgorithmDashboard.js` 三处**

1. import 区（第 3 行 `import { API_BASE, apiFetch } from './api/apiClient';` 之后）新增：

```js
import PersonalSpaceTab from './components/PersonalSpaceTab';
```

2. `tabs` 数组（原 `:292-296`）由：

```js
  const tabs = [
    { key: 'helloworld', label: 'Hello World' },
    { key: 'hash', label: '哈希算法' },
    { key: 'bubbleSort', label: '冒泡排序' },
  ];
```

改为：

```js
  const tabs = [
    { key: 'helloworld', label: 'Hello World' },
    { key: 'hash', label: '哈希算法' },
    { key: 'bubbleSort', label: '冒泡排序' },
    { key: 'personalSpace', label: '个人空间' },
  ];
```

3. Tab 条件渲染区（原 `:325-327`）由：

```js
      {activeTab === 'helloworld' && <HelloWorldTab />}
      {activeTab === 'hash' && <HashTab />}
      {activeTab === 'bubbleSort' && <BubbleSortTab />}
```

改为：

```js
      {activeTab === 'helloworld' && <HelloWorldTab />}
      {activeTab === 'hash' && <HashTab />}
      {activeTab === 'bubbleSort' && <BubbleSortTab />}
      {activeTab === 'personalSpace' && <PersonalSpaceTab />}
```

- [ ] **Step 4: 运行测试，确认通过**

Run: `CI=true npm test -- --watchAll=false --runTestsByPath src/AlgorithmDashboard.test.js`
Expected: PASS，1 个用例通过。

- [ ] **Step 5: 全量回归 + 生产构建（各执行一次）**

Run: `CI=true npm test -- --watchAll=false`
Expected: 全部 12 个用例通过（apiClient 2 + todoApi 5 + PersonalSpaceTab 4 + AlgorithmDashboard 1），无失败。

Run: `npm run build`
Expected: 构建成功退出（exit 0），产物输出到 `build/`，无编译错误。

- [ ] **Step 6: 手动冒烟（可选，需要后端 `http://localhost:8080`）**

Run: `npm start`，浏览器打开 `http://localhost:3000`：
1. 点击顶部「个人空间」Tab，看到「新增待办事项」表单；
2. 名称留空点「创建待办」→ 红色提示「请输入事项名称」；
3. 填名称「写周报」、描述「周五前」点「创建待办」→ 绿色提示「创建成功（ID: ...）」且表单清空。
（后端未就绪时第 3 步应显示「请求失败」，属预期的优雅降级。）

- [ ] **Step 7: Commit**

```bash
git add src/AlgorithmDashboard.js src/AlgorithmDashboard.test.js
git commit -m "feat: 主页面挂载个人空间 Tab"
```

---

## 验证与降级

- 本计划编写环境已探测确认**无 node/npm**（`command -v node/npm` 失败），因此计划阶段的验证止于静态核对；上述所有测试/构建命令须由具备 Node ≥ 16 环境的执行节点运行。
- 执行节点若同样缺失 Node 或 `npm install` 失败/超时（>120s），按降级协议停止构建，转为静态审查：核对 `createTodo` 的三个校验分支（空名/超长名/超长描述）、网络异常分支、组件 loading/结果态状态机、Tab 挂载三处修改点的标识符一致性。
- 验证总耗时上限 5 分钟：`npm run build` 只在 Task 4 执行一次；同模块测试连续失败 ≥2 次即降级，不得换参数重试。
- 后端 `POST /api/todos` 不在本仓库范围：组件级验收以 mock fetch 的测试为准；真实联调依赖后端团队按上文「API 契约」交付接口。

## 验收对照（需求 → 任务）

- 「帮助用户记录日常待办事项」→ Task 3 表单 + Task 4 Tab 入口。
- 「核心功能：新增待办事项」→ Task 2 `createTodo` + Task 3 提交流程。
- 「任务信息：事项名称和描述」→ Task 3 名称输入框（必填校验，Task 2）+ 描述多行输入（选填）。
- 「目标用户：内部用户」→ 沿用 `X-User-Id`（localStorage `userId`，缺省 `anonymous`），Task 1/2 测试覆盖。
- 「最小闭环：仅创建」→ 全部任务不含列表/编辑/删除；创建结果仅以反馈条呈现。
