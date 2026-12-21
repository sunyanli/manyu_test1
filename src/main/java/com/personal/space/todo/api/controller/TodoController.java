package com.personal.space.todo.api.controller;

import com.personal.space.common.context.LoginUser;
import com.personal.space.common.context.LoginUserContext;
import com.personal.space.common.model.Result;
import com.personal.space.todo.api.request.TodoCreateRequest;
import com.personal.space.todo.api.vo.TodoCreateVO;
import com.personal.space.todo.service.TodoService;
import com.personal.space.todo.service.dto.TodoCreateParam;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 待办事项 oneapi 控制器（W01）。
 * 本期仅提供新建能力；归属人一律取登录上下文，请求体中的归属字段直接忽略（R03）。
 *
 * @author AiWork
 */
@RestController
@RequestMapping("/api/todo")
public class TodoController {

    private final TodoService todoService;

    public TodoController(TodoService todoService) {
        this.todoService = todoService;
    }

    /**
     * 新建待办事项。
     *
     * @param request 入参（title 必填，description 选填）
     * @return 创建结果
     */
    @PostMapping
    public Result<TodoCreateVO> create(@Valid @RequestBody TodoCreateRequest request) {
        LoginUser loginUser = LoginUserContext.getRequired();

        TodoCreateParam param = new TodoCreateParam();
        param.setTenantId(loginUser.getTenantId());
        param.setUserId(loginUser.getUserId());
        param.setTitle(request.getTitle());
        param.setDescription(request.getDescription());

        return Result.ok(TodoCreateVO.from(todoService.create(param)));
    }
}
