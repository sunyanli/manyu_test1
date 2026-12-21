package com.personal.space.common.model;

/**
 * oneapi 通用出参结构：{code, msg, data}。
 *
 * @param <T> 业务数据类型
 * @author AiWork
 */
public class Result<T> {

    /** 成功结果码 */
    public static final String SUCCESS_CODE = "OK";

    /** 结果码，成功为 OK，失败为业务错误码 */
    private String code;

    /** 提示信息 */
    private String msg;

    /** 业务数据 */
    private T data;

    public Result() {
    }

    public Result(String code, String msg, T data) {
        this.code = code;
        this.msg = msg;
        this.data = data;
    }

    /**
     * 构造成功出参，code 固定为 OK。
     *
     * @param data 业务数据
     * @param <T>  业务数据类型
     * @return 成功结果
     */
    public static <T> Result<T> ok(T data) {
        return new Result<>(SUCCESS_CODE, "SUCCESS", data);
    }

    /**
     * 构造失败出参，data 固定为 null。
     *
     * @param code 业务错误码（如 TODO_001）
     * @param msg  对外可读提示信息
     * @param <T>  业务数据类型
     * @return 失败结果
     */
    public static <T> Result<T> fail(String code, String msg) {
        return new Result<>(code, msg, null);
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getMsg() {
        return msg;
    }

    public void setMsg(String msg) {
        this.msg = msg;
    }

    public T getData() {
        return data;
    }

    public void setData(T data) {
        this.data = data;
    }

    @Override
    public String toString() {
        return "Result{code=" + code + ", msg=" + msg + ", data=" + data + "}";
    }
}
