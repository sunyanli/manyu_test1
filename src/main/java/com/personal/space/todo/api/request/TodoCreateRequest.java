package com.personal.space.todo.api.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * 新建待办事项 oneapi 入参。
 * 归属人字段不接受前端传入，仅由登录上下文注入（R03）。
 *
 * @author AiWork
 */
public class TodoCreateRequest {

    /** 事项名称，去首尾空格后非空，长度 ≤128 */
    @NotBlank(message = "事项名称不能为空")
    @Size(max = 128, message = "事项名称长度不能超过128个字符")
    private String title;

    /** 事项描述，选填，长度 ≤512，缺省按空串处理 */
    @Size(max = 512, message = "事项描述长度不能超过512个字符")
    private String description;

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
        return "TodoCreateRequest{title=" + title + "}";
    }
}
