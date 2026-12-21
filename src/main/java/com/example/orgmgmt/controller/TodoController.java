package com.example.orgmgmt.controller;

import com.example.orgmgmt.common.ApiResponse;
import com.example.orgmgmt.dto.TodoCreateRequest;
import com.example.orgmgmt.dto.TodoVO;
import com.example.orgmgmt.service.TodoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

/**
 * 待办事项控制器
 */
@RestController
@RequestMapping("/api/todos")
@RequiredArgsConstructor
public class TodoController {

    private final TodoService todoService;

    /**
     * 新建待办事项
     */
    @PostMapping
    public ApiResponse<TodoVO> create(@Valid @RequestBody TodoCreateRequest request) {
        TodoVO vo = todoService.create(request);
        return ApiResponse.success(vo);
    }
}
