package com.personal.space.todo.service.dto;

import java.time.LocalDateTime;

/**
 * 创建待办事项 Service 层出参。
 *
 * @author AiWork
 */
public class TodoCreateResult {

    /** 新建待办事项主键 ID */
    private Long id;

    /** 事项名称（回显） */
    private String title;

    /** 事项描述（回显） */
    private String description;

    /** 事项状态，固定 TODO */
    private String status;

    /** 创建时间（数据库当前时间） */
    private LocalDateTime gmtCreate;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    @Override
    public String toString() {
        return "TodoCreateResult{id=" + id + ", title=" + title + ", status=" + status + "}";
    }
}
