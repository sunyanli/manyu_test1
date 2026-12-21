package com.personal.space.common.context;

import com.personal.space.common.exception.BizException;

/**
 * 登录用户上下文持有者（ThreadLocal）。
 * 归属人 tenantId/userId 一律从这里获取，杜绝前端伪造的水平越权。
 *
 * @author AiWork
 */
public final class LoginUserContext {

    /** 登录态缺失错误码 */
    public static final String UNAUTHORIZED_CODE = "TODO_002";

    private static final ThreadLocal<LoginUser> HOLDER = new ThreadLocal<>();

    private LoginUserContext() {
        throw new IllegalStateException("Utility class");
    }

    /**
     * 写入当前请求的登录用户。
     *
     * @param loginUser 登录用户，不允许为 null
     */
    public static void set(LoginUser loginUser) {
        HOLDER.set(loginUser);
    }

    /**
     * 获取当前请求的登录用户。
     *
     * @return 登录用户
     * @throws BizException 未登录或会话失效时抛出 TODO_002
     */
    public static LoginUser getRequired() {
        LoginUser loginUser = HOLDER.get();
        if (loginUser == null) {
            throw new BizException(UNAUTHORIZED_CODE, "请先登录");
        }
        return loginUser;
    }

    /**
     * 清理当前线程上下文，防止线程复用导致的数据串号。
     */
    public static void clear() {
        HOLDER.remove();
    }
}
