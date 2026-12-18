package com.example.orgmgmt.controller;

import com.example.orgmgmt.common.ApiResponse;
import com.example.orgmgmt.dto.TodoCreateRequest;
import com.example.orgmgmt.dto.TodoItemVO;
import com.example.orgmgmt.service.TodoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 待办事项控制器
 *
 * 说明：/api/todos 纳入 SecurityConfig 现有 anyRequest().authenticated()
 * 统一认证拦截，不加入白名单；待办创建为全体内部用户通用能力，无角色区分。
 */
@RestController
@RequestMapping("/api/todos")
@RequiredArgsConstructor
public class TodoController {

    private final TodoService todoService;

    /**
     * 新增待办事项
     */
    @PostMapping
    public ApiResponse<TodoItemVO> create(@Valid @RequestBody TodoCreateRequest request) {
        return ApiResponse.success(todoService.create(request));
    }
}
