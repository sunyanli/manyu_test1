package com.example.orgmgmt.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.baomidou.mybatisplus.annotation.Version;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 待办事项实体
 */
@Data
@TableName("todo_item")
public class TodoItem {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** 事项名称 */
    private String title;

    /** 事项描述（选填，空串表示未填写） */
    private String description;

    /** 创建人员工ID（逻辑关联 employees.id） */
    private Long creatorId;

    /** 租户ID（预留，本期默认 default） */
    private String tenantId;

    /** 状态：active/completed，本期仅写入 active */
    private String status;

    /** 乐观锁版本（预留，与现有表惯例一致） */
    @Version
    private Integer version;

    /** 创建时间 */
    private LocalDateTime gmtCreate;

    /** 修改时间 */
    private LocalDateTime gmtModified;
}
