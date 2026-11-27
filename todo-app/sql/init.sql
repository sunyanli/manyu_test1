-- ============================================================
-- 待办事项应用 初始化脚本（对应系分 5.1.1.1 todo_item 表设计）
-- 规范：表名小写下划线；必备三字段 id/gmt_create/gmt_modified；
--       datetime 非 timestamp；utf8mb4；本期不建业务索引（无查询接口）
-- ============================================================

CREATE DATABASE IF NOT EXISTS `todo_app`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_general_ci;

USE `todo_app`;

CREATE TABLE IF NOT EXISTS `todo_item` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '系统自增主键',
  `name`        VARCHAR(64)     NOT NULL                COMMENT '事项名称，服务端 trim 后存储',
  `description` VARCHAR(2000)   NOT NULL DEFAULT ''     COMMENT '事项描述，选填，按用户原文存储',
  `creator_id`  VARCHAR(32)     NOT NULL                COMMENT '创建人内部用户标识，服务端从登录态注入',
  `gmt_create`  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `gmt_modified` DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '修改时间（更新时自动维护）',
  PRIMARY KEY (`id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_general_ci
  COMMENT = '待办事项表：内部用户记录的一条日常待办';
