package com.example.orgmgmt.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * 待办事项创建请求 DTO
 */
@Data
public class TodoCreateRequest {

    /** 事项名称，必填，≤100 字符 */
    @NotBlank(message = "事项名称不能为空")
    @Size(max = 100, message = "事项名称不能超过100个字符")
    private String name;

    /** 事项描述，选填，≤500 字符 */
    @Size(max = 500, message = "事项描述不能超过500个字符")
    private String description;
}
