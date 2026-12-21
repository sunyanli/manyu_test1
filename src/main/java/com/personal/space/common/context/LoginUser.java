package com.personal.space.common.context;

/**
 * 登录用户信息（归属人上下文）。
 * 由登录态拦截器从公司统一登录组件解析后写入。
 *
 * @author AiWork
 */
public class LoginUser {

    /** 租户标识 */
    private final String tenantId;

    /** 用户标识 */
    private final String userId;

    public LoginUser(String tenantId, String userId) {
        this.tenantId = tenantId;
        this.userId = userId;
    }

    public String getTenantId() {
        return tenantId;
    }

    public String getUserId() {
        return userId;
    }

    @Override
    public String toString() {
        return "LoginUser{tenantId=" + tenantId + ", userId=" + userId + "}";
    }
}
