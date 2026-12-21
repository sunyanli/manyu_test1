package com.example.orgmgmt.dto;

import lombok.Data;

import java.time.LocalDateTime;

/**
 * 待办事项视图对象
 */
@Data
public class TodoVO {

    private Long id;

    private String name;

    private String description;

    private String status;

    private LocalDateTime createTime;
}
