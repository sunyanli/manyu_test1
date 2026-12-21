package com.personal.space.todo.service.dto;

/**
 * 创建待办事项 Service 层入参。
 * 归属人 tenantId/userId 由 Web 层从登录上下文注入，前端不可传。
 *
 * @author AiWork
 */
public class TodoCreateParam {

    /** 租户标识 */
    private String tenantId;

    /** 归属人（创建人） */
    private String userId;

    /** 事项名称（已通过 Web 层校验非空且长度 ≤128） */
    private String title;

    /** 事项描述（长度 ≤512，允许为 null，Service 层按空串处理） */
    private String description;

    public String getTenantId() {
        return tenantId;
    }

    public void setTenantId(String tenantId) {
        this.tenantId = tenantId;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    @Override
    public String toString() {
        return "TodoCreateParam{tenantId=" + tenantId + ", userId=" + userId + ", title=" + title + "}";
    }
}
