package com.personal.space.todo.service.impl;

import com.personal.space.common.exception.BizException;
import com.personal.space.todo.common.enums.TodoErrorCodeEnum;
import com.personal.space.todo.common.enums.TodoStatusEnum;
import com.personal.space.todo.dao.entity.TodoItemDO;
import com.personal.space.todo.dao.mapper.TodoItemMapper;
import com.personal.space.todo.service.TodoService;
import com.personal.space.todo.service.dto.TodoCreateParam;
import com.personal.space.todo.service.dto.TodoCreateResult;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

/**
 * 待办事项业务服务实现。
 * 本期最小闭环仅提供创建能力：单条 INSERT，无共享资源竞争，无需加锁。
 *
 * @author AiWork
 */
@Service
public class TodoServiceImpl implements TodoService {

    private static final Logger LOGGER = LoggerFactory.getLogger(TodoServiceImpl.class);

    private final TodoItemMapper todoItemMapper;

    public TodoServiceImpl(TodoItemMapper todoItemMapper) {
        this.todoItemMapper = todoItemMapper;
    }

    @Override
    public TodoCreateResult create(TodoCreateParam param) {
        // 预检查代替 catch NPE（异常日志规约 2.1）
        if (param == null || !StringUtils.hasText(param.getTitle())) {
            throw new BizException(TodoErrorCodeEnum.PARAM_INVALID.getCode(),
                    TodoErrorCodeEnum.PARAM_INVALID.getMsg());
        }
        // R03：归属人必须来自登录上下文，缺失视为未登录
        if (!StringUtils.hasText(param.getTenantId()) || !StringUtils.hasText(param.getUserId())) {
            throw new BizException(TodoErrorCodeEnum.UNAUTHORIZED.getCode(),
                    TodoErrorCodeEnum.UNAUTHORIZED.getMsg());
        }

        TodoItemDO todoItem = new TodoItemDO();
        todoItem.setTenantId(param.getTenantId());
        todoItem.setUserId(param.getUserId());
        // R01：名称去首尾空格后存储
        todoItem.setTitle(param.getTitle().trim());
        // R02：描述缺省按空串存储
        todoItem.setDescription(param.getDescription() == null ? "" : param.getDescription());
        // R04：新记录状态固定 TODO，创建时间取数据库当前时间
        todoItem.setStatus(TodoStatusEnum.TODO.name());

        try {
            todoItemMapper.insert(todoItem);
        } catch (DataAccessException e) {
            // 只捕获非稳定代码（数据库写入），记录案发现场与堆栈；userId 仅打印掩码后内容
            LOGGER.error("create todo item failed, userId:{}, title:{}", maskUserId(param.getUserId()),
                    todoItem.getTitle(), e);
            throw new BizException(TodoErrorCodeEnum.SYSTEM_ERROR.getCode(),
                    TodoErrorCodeEnum.SYSTEM_ERROR.getMsg(), e);
        }

        if (LOGGER.isInfoEnabled()) {
            LOGGER.info("create todo item success, id:{}, userId:{}", todoItem.getId(),
                    maskUserId(param.getUserId()));
        }
        return buildResult(todoItem);
    }

    private TodoCreateResult buildResult(TodoItemDO todoItem) {
        TodoCreateResult result = new TodoCreateResult();
        result.setId(todoItem.getId());
        result.setTitle(todoItem.getTitle());
        result.setDescription(todoItem.getDescription());
        result.setStatus(todoItem.getStatus());
        result.setGmtCreate(todoItem.getGmtCreate());
        return result;
    }

    /**
     * userId 日志脱敏：保留前 1 位与后 1 位，中间以 * 替代。
     */
    private String maskUserId(String userId) {
        if (userId == null || userId.length() <= 2) {
            return "***";
        }
        return userId.charAt(0) + "***" + userId.charAt(userId.length() - 1);
    }
}
