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
