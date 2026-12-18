package com.example.orgmgmt.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 待办事项视图对象
 */
@Data
public class TodoItemVO {

    /** 待办事项ID */
    private Long id;

    /** 事项名称 */
    private String title;

    /** 事项描述 */
    private String description;

    /** 创建人ID */
    private Long creatorId;

    /** 状态，创建后固定为 active */
    private String status;

    /** 创建时间（yyyy-MM-dd HH:mm:ss） */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime gmtCreate;
}
