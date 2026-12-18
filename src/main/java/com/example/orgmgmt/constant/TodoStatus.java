package com.example.orgmgmt.constant;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 待办事项状态常量
 */
@Getter
@AllArgsConstructor
public enum TodoStatus {

    /** 待处理（创建后默认状态） */
    ACTIVE("active"),

    /** 已完成（预留，本期无流转入口） */
    COMPLETED("completed");

    private final String value;
}
