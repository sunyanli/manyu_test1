package com.personal.space.todo.api.vo;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.personal.space.todo.service.dto.TodoCreateResult;

import java.time.LocalDateTime;

/**
 * 新建待办事项 oneapi 出参（data 部分）。
 *
 * @author AiWork
 */
public class TodoCreateVO {

    /** 新建待办事项主键 ID */
    private Long id;

    /** 事项名称（回显） */
    private String title;

    /** 事项描述（回显） */
    private String description;

    /** 事项状态，固定 TODO */
    private String status;

    /** 创建时间，格式 yyyy-MM-dd HH:mm:ss */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime gmtCreate;

    public static TodoCreateVO from(TodoCreateResult result) {
        TodoCreateVO vo = new TodoCreateVO();
        vo.setId(result.getId());
        vo.setTitle(result.getTitle());
        vo.setDescription(result.getDescription());
        vo.setStatus(result.getStatus());
        vo.setGmtCreate(result.getGmtCreate());
        return vo;
    }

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
        return "TodoCreateVO{id=" + id + ", title=" + title + ", status=" + status + "}";
    }
}
