package com.example.orgmgmt.service;

import com.example.orgmgmt.dto.TodoCreateRequest;
import com.example.orgmgmt.dto.TodoVO;

/**
 * 待办事项服务
 */
public interface TodoService {

    /**
     * 新建待办事项，status 固定写入 TODO
     */
    TodoVO create(TodoCreateRequest request);
}
