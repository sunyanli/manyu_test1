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
