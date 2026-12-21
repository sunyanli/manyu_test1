-- 待办事项表 DDL（个人空间-新建待办事项，最小闭环仅创建）
-- 规范：表名/字段名小写下划线；必备 id/gmt_create/gmt_modified；无外键/触发器；
--      状态用 varchar 而非 enum；索引前缀 pk_/idx_。
CREATE TABLE IF NOT EXISTS todo_item (
    id           BIGINT      NOT NULL AUTO_INCREMENT COMMENT '系统自增主键',
    tenant_id    VARCHAR(32) NOT NULL DEFAULT '' COMMENT '租户标识，租户隔离使用',
    user_id      VARCHAR(64) NOT NULL DEFAULT '' COMMENT '归属人（创建人），取登录上下文',
    title        VARCHAR(128) NOT NULL DEFAULT '' COMMENT '事项名称',
    description  VARCHAR(512) NOT NULL DEFAULT '' COMMENT '事项描述，允许空串',
    status       VARCHAR(16) NOT NULL DEFAULT 'TODO' COMMENT '事项状态：TODO-待处理，DONE-已完成（预留）',
    gmt_create   DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    gmt_modified DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间',
    PRIMARY KEY pk_todo_item (id),
    KEY idx_todo_item_user (tenant_id, user_id, status)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT ='待办事项表';
