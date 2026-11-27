// ============================================================
// 全局常量：统一出参 code、模块错误码、业务长度限制
// 错误码格式：{MODULE}_{SEQ}（对应系分 5.0 全局约定）
// ============================================================

/** 统一出参成功码 */
export const RESPONSE_CODE_OK = 'OK';

/** 统一出参成功提示 */
export const RESPONSE_MSG_OK = 'SUCCESS';

/** todo 模块错误码 */
export const ERROR_CODE_PARAM_INVALID = 'TODO_001'; // 参数不合法
export const ERROR_CODE_SYSTEM_ERROR = 'TODO_002'; // 系统繁忙
export const ERROR_CODE_UNAUTHORIZED = 'TODO_003'; // 未登录或登录态失效
export const ERROR_CODE_FEATURE_DISABLED = 'TODO_004'; // 功能未开放（灰度未命中/应急关闭）

/** common 模块错误码 */
export const ERROR_CODE_NOT_FOUND = 'COMMON_001'; // 接口不存在

/** 事项名称最大长度（todo_item.name varchar(64)） */
export const TODO_NAME_MAX_LEN = 64;

/** 事项描述最大长度（todo_item.description varchar(2000)） */
export const TODO_DESC_MAX_LEN = 2000;

/** 登录态用户标识请求头（内部网关完成 SSO 认证后透传） */
export const USER_ID_HEADER = 'x-user-id';
