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
