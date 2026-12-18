-- todo_item 表（待办事项）
CREATE TABLE IF NOT EXISTS todo_item (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '系统自增主键',
    title VARCHAR(100) NOT NULL DEFAULT '' COMMENT '事项名称',
    description VARCHAR(500) NOT NULL DEFAULT '' COMMENT '事项描述（选填，空串表示未填写）',
    creator_id BIGINT NOT NULL DEFAULT 0 COMMENT '创建人员工ID（逻辑关联 employees.id）',
    tenant_id VARCHAR(32) NOT NULL DEFAULT 'default' COMMENT '租户ID（预留，本期默认 default）',
    status VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态: active/completed',
    version INT NOT NULL DEFAULT 0 COMMENT '乐观锁版本（预留）',
    gmt_create DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    gmt_modified DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
    INDEX idx_creator_id (creator_id),
    INDEX idx_tenant_id (tenant_id)
) COMMENT '待办事项表';
