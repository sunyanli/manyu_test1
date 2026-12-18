package com.example.orgmgmt.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * 待办事项创建请求
 */
@Data
public class TodoCreateRequest {

    /**
     * 事项名称，去除首尾空白后非空，长度 ≤100。
     * 长度校验在 Service 层 trim 后执行（R01），此处不做 @Size 以避免
     * 对未 trim 原始字符串的边界误判。
     */
    @NotBlank(message = "TODO_001: 事项名称为空或超长")
    private String title;

    /** 事项描述，长度 ≤500，未传时落库为空串 */
    @Size(max = 500, message = "TODO_002: 事项描述超长")
    private String description;

    /**
     * 创建人员工ID。
     * 过渡方案（系分假设 A02）：当前无统一登录身份体系，由入参显式传入；
     * 待安全上下文提供身份后改由服务端填充。
     */
    @NotNull(message = "TODO_003: 创建人身份缺失或非法")
    private Long creatorId;
}
