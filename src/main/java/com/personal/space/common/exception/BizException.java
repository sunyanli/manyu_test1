package com.personal.space.common.exception;

/**
 * 业务异常（unchecked）。
 * 携带错误码，由全局异常处理器统一转换为 {code, msg, data} 响应。
 *
 * @author AiWork
 */
public class BizException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    /** 错误码 */
    private final String code;

    public BizException(String code, String msg) {
        super(msg);
        this.code = code;
    }

    public BizException(String code, String msg, Throwable cause) {
        super(msg, cause);
        this.code = code;
    }

    public String getCode() {
        return code;
    }

    @Override
    public String toString() {
        return "BizException{code=" + code + ", msg=" + getMessage() + "}";
    }
}
