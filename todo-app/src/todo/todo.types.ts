// ============================================================
// 待办模块类型定义（对应系分 4.3 S01 与 5.1.2 W01 出参 data）
// ============================================================

/** 创建待办命令（Service 层入参，已通过参数校验） */
export interface CreateTodoCommand {
  name: string;
  description: string;
}

/** 待办 DTO（oneapi 出参 data 结构，camelCase） */
export interface TodoDTO {
  id: number;
  name: string;
  description: string;
  creatorId: string;
  /** ISO 8601 时间串，取自数据库默认值维护的 gmt_create */
  gmtCreate: string;
}
