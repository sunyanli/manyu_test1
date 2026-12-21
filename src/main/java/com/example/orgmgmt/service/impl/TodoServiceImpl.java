package com.example.orgmgmt.service.impl;

import com.example.orgmgmt.dto.TodoCreateRequest;
import com.example.orgmgmt.dto.TodoVO;
import com.example.orgmgmt.entity.Todo;
import com.example.orgmgmt.mapper.TodoMapper;
import com.example.orgmgmt.service.TodoService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * 待办事项服务实现
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class TodoServiceImpl implements TodoService {

    /** 创建时固定写入的状态，DONE 为后续扩展预留 */
    private static final String STATUS_TODO = "TODO";

    private final TodoMapper todoMapper;

    @Override
    public TodoVO create(TodoCreateRequest request) {
        Todo todo = new Todo();
        todo.setName(request.getName());
        todo.setDescription(request.getDescription());
        todo.setStatus(STATUS_TODO);
        todoMapper.insert(todo);
        log.info("创建待办事项成功, id={}, name={}", todo.getId(), todo.getName());
        return convertToVO(todo);
    }

    private TodoVO convertToVO(Todo todo) {
        TodoVO vo = new TodoVO();
        vo.setId(todo.getId());
        vo.setName(todo.getName());
        vo.setDescription(todo.getDescription());
        vo.setStatus(todo.getStatus());
        vo.setCreateTime(todo.getCreateTime());
        return vo;
    }
}
