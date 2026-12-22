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
