package com.personal.space.todo.dao.entity;

import java.time.LocalDateTime;

/**
 * 待办事项数据对象，对应表 todo_item。
 *
 * @author AiWork
 */
public class TodoItemDO {

    /** 系统自增主键 */
    private Long id;

    /** 租户标识 */
    private String tenantId;

    /** 归属人（创建人），取登录上下文 */
    private String userId;

    /** 事项名称 */
    private String title;

    /** 事项描述，允许空串 */
    private String description;

    /** 事项状态，见 TodoStatusEnum */
    private String status;

    /** 创建时间（取数据库当前时间） */
    private LocalDateTime gmtCreate;

    /** 修改时间 */
    private LocalDateTime gmtModified;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getGmtCreate() {
        return gmtCreate;
    }

    public void setGmtCreate(LocalDateTime gmtCreate) {
        this.gmtCreate = gmtCreate;
    }

    public LocalDateTime getGmtModified() {
        return gmtModified;
    }

    public void setGmtModified(LocalDateTime gmtModified) {
        this.gmtModified = gmtModified;
    }

    @Override
    public String toString() {
        return "TodoItemDO{id=" + id + ", tenantId=" + tenantId + ", userId=" + userId
                + ", title=" + title + ", status=" + status + ", gmtCreate=" + gmtCreate + "}";
    }
}
