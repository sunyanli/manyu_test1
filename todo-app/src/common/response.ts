// ============================================================
// 统一出参结构 {code, msg, data}（对应系分 5.0 全局约定）
// ============================================================

import { RESPONSE_CODE_OK, RESPONSE_MSG_OK } from './constants';

export interface ApiResponse<T> {
  code: string;
  msg: string;
  data: T | null;
}

export function ok<T>(data: T): ApiResponse<T> {
  return { code: RESPONSE_CODE_OK, msg: RESPONSE_MSG_OK, data };
}

export function fail(code: string, msg: string): ApiResponse<null> {
  return { code, msg, data: null };
}
