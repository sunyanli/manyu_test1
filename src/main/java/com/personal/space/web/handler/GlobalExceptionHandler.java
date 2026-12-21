package com.personal.space.web.handler;

import com.personal.space.common.exception.BizException;
import com.personal.space.common.model.Result;
import com.personal.space.todo.common.enums.TodoErrorCodeEnum;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.BindException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * 全局异常处理器：将异常统一转换为 {code, msg, data} 响应。
 *
 * @author AiWork
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger LOGGER = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    /**
     * 业务异常：按错误码返回。
     */
    @ExceptionHandler(BizException.class)
    public Result<Void> handleBizException(BizException e) {
        LOGGER.warn("biz exception, code:{}, msg:{}", e.getCode(), e.getMessage());
        return Result.fail(e.getCode(), e.getMessage());
    }

    /**
     * 入参校验/报文解析失败：返回 TODO_001。
     */
    @ExceptionHandler({BindException.class, HttpMessageNotReadableException.class})
    public Result<Void> handleParamException(Exception e) {
        LOGGER.warn("param invalid, errorMessage:{}", e.getMessage());
        return Result.fail(TodoErrorCodeEnum.PARAM_INVALID.getCode(),
                TodoErrorCodeEnum.PARAM_INVALID.getMsg());
    }

    /**
     * 兜底系统异常：返回 TODO_003，记录完整堆栈。
     */
    @ExceptionHandler(Exception.class)
    public Result<Void> handleException(Exception e) {
        LOGGER.error("system error, errorMessage:{}", e.getMessage(), e);
        return Result.fail(TodoErrorCodeEnum.SYSTEM_ERROR.getCode(),
                TodoErrorCodeEnum.SYSTEM_ERROR.getMsg());
    }
}
