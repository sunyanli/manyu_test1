package com.personal.space.todo.common.enums;

/**
 * 待办事项模块错误码枚举，格式 {MODULE}_{SEQ}。
 * 错误码不直接作为用户提示，msg 为对外可读文案。
 *
 * @author AiWork
 */
public enum TodoErrorCodeEnum {

    /** 参数校验失败（名称为空/超长、描述超长） */
    PARAM_INVALID("TODO_001", "事项名称不能为空或超长，或事项描述超长"),

    /** 登录态缺失或失效 */
    UNAUTHORIZED("TODO_002", "请先登录"),

    /** 系统异常（数据库写入失败等） */
    SYSTEM_ERROR("TODO_003", "系统繁忙，请稍后重试");

    private final String code;

    private final String msg;

    TodoErrorCodeEnum(String code, String msg) {
        this.code = code;
        this.msg = msg;
    }

    public String getCode() {
        return code;
    }

    public String getMsg() {
        return msg;
    }
}
