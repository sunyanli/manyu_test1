package com.example.orgmgmt.service;

import com.example.orgmgmt.dto.TodoCreateRequest;
import com.example.orgmgmt.dto.TodoItemVO;

/**
 * 待办事项服务
 */
public interface TodoService {

    /**
     * 创建待办事项
     *
     * @param request 创建请求（title 必填，description 选填，creatorId 必填）
     * @return 创建成功的待办事项视图对象（含生成的待办ID）
     */
    TodoItemVO create(TodoCreateRequest request);
}
