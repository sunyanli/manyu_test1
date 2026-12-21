package com.personal.space.todo.service;

import com.personal.space.todo.service.dto.TodoCreateParam;
import com.personal.space.todo.service.dto.TodoCreateResult;

/**
 * 待办事项业务服务。
 *
 * @author AiWork
 */
public interface TodoService {

    /**
     * 创建待办事项（归属人取登录上下文注入的 tenantId/userId，状态固定 TODO）。
     *
     * @param param 创建入参，不允许为 null
     * @return 创建结果（含主键 ID 与数据库创建时间）
     * @throws com.personal.space.common.exception.BizException 参数非法 TODO_001、未登录 TODO_002、系统异常 TODO_003
     */
    TodoCreateResult create(TodoCreateParam param);
}
