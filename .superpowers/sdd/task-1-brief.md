# Task 1: 建表迁移 + Todo 实体 + TodoMapper

所属项目：orgmgmt 单体工程（Spring Boot 3.2.5 + MyBatis-Plus 3.5.6 + MySQL 8）新增 `todo` 模块，仅实现「新建待办事项」最小闭环。本任务是模块起点。

**Files:**
- Create: `src/main/resources/db/migration/V2__add_todo.sql`
- Create: `src/main/java/com/example/orgmgmt/entity/Todo.java`
- Create: `src/main/java/com/example/orgmgmt/mapper/TodoMapper.java`

**Produces:**
- `Todo` 实体：`Long id`、`String name`、`String description`、`String status`、`LocalDateTime createTime`（INSERT 填充）、`LocalDateTime updateTime`（INSERT_UPDATE 填充），Lombok `@Data`。
- `TodoMapper extends BaseMapper<Todo>`，后续 Service 依赖 `todoMapper.insert(todo)`。

## Step 1: 创建迁移 SQL（内容逐字使用）

```sql
-- todo 表
CREATE TABLE IF NOT EXISTS todo (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL COMMENT '事项名称',
    description VARCHAR(500) DEFAULT NULL COMMENT '事项描述',
    status VARCHAR(20) NOT NULL DEFAULT 'TODO' COMMENT '状态: TODO/DONE（DONE 为后续扩展预留）',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_status (status),
    INDEX idx_create_time (create_time)
) COMMENT '待办事项表';
```

## Step 2: 创建 Todo 实体（模式对齐 `entity/Employee.java`，不含 `@Version`，内容逐字使用）

```java
package com.example.orgmgmt.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 待办事项实体
 */
@Data
@TableName("todo")
public class Todo {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String name;

    private String description;

    private String status;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
```

## Step 3: 创建 TodoMapper（模式对齐 `mapper/EmployeeMapper.java`，内容逐字使用）

```java
package com.example.orgmgmt.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.orgmgmt.entity.Todo;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface TodoMapper extends BaseMapper<Todo> {
}
```

## Step 4: 编译验证

Run: `mvn -q compile`
Expected: BUILD SUCCESS（无编译错误）

## Step 5: Commit —— 【跳过】控制器所在会话禁止 Git 写操作，本任务不执行 git commit；以变更文件清单代替。

## 全局约束（绑定）

- 不修改任何既有业务代码文件；仅新增上述 3 个文件。
- 审计字段口径与现有实体（Employee）一致：`@TableField(fill = FieldFill.INSERT)` / `FieldFill.INSERT_UPDATE`，落库依赖数据库默认值；工程中无 MetaObjectHandler，不要新增。
- 表名 `todo`，时间字段 `create_time` / `update_time`（`map-underscore-to-camel-case: true` 已开启，实体用驼峰 `createTime` / `updateTime`）。
- 数据归属：全局共享池，不记录创建人/所属人。
