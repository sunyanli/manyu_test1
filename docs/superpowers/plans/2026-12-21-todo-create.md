# 待办事项-新建 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 orgmgmt 单体工程中新增 `todo` 模块，提供「POST /api/todos 新建待办事项」接口，完成最小闭环（仅创建）。

**Architecture:** 完整沿用 employee/department 模块分层：Controller → Service → Mapper → Entity（MyBatis-Plus）。统一返回 `ApiResponse`，参数校验用 spring-boot-starter-validation，校验失败由现有 `GlobalExceptionHandler` 统一返回 400。审计字段沿用现有实现：`@TableField(fill = ...)` 注解 + 数据库 `DEFAULT CURRENT_TIMESTAMP`（工程中没有 MetaObjectHandler，不要新增）。

**Tech Stack:** Spring Boot 3.2.5 / Java 17 / MyBatis-Plus 3.5.6 / MySQL 8 / Spring Security / Lombok / JUnit 5 + Mockito。

**Spec:** `docs/superpowers/specs/2026-12-21-todo-create-design.md`

## Global Constraints

- 数据归属：全局共享池，不记录创建人/所属人。
- 字段约束：`name` 必填且 ≤100 字符（`@NotBlank` + `@Size(max = 100)`）；`description` 选填且 ≤500 字符（`@Size(max = 500)`）。
- 状态字段：`status` 取值 TODO/DONE，创建时由 Service 显式写入 `"TODO"`；本期不暴露状态修改能力。
- 功能范围：仅 `POST /api/todos` 一个接口；列表/查询/完成/删除、归属人、权限隔离、优先级/截止时间/标签、前端页面均为非目标（YAGNI），不要实现。
- 权限：沿用现有 `SecurityConfig` 认证规则，**不新增** `@PreAuthorize`，不修改 `SecurityConfig`。
- 不修改任何既有业务代码文件；仅新增文件（迁移 SQL + todo 模块的 7 个 Java 文件 + 1 个测试文件）。
- 审计字段口径与现有实体（Employee）一致：`@TableField(fill = FieldFill.INSERT)` / `FieldFill.INSERT_UPDATE`，落库依赖数据库默认值。
- 表名字段名遵循 spec 第 3 节：表名 `todo`，时间字段 `create_time` / `update_time`（`map-underscore-to-camel-case: true` 已开启，实体用驼峰 `createTime` / `updateTime`）。

---

### Task 1: 建表迁移 + Todo 实体 + TodoMapper

**Files:**
- Create: `src/main/resources/db/migration/V2__add_todo.sql`
- Create: `src/main/java/com/example/orgmgmt/entity/Todo.java`
- Create: `src/main/java/com/example/orgmgmt/mapper/TodoMapper.java`

**Interfaces:**
- Consumes: 无（本模块起点）。
- Produces:
  - `Todo` 实体：`Long id`、`String name`、`String description`、`String status`、`LocalDateTime createTime`（INSERT 填充）、`LocalDateTime updateTime`（INSERT_UPDATE 填充）。后续 Task 2/3 依赖这些 getter/setter（Lombok `@Data`）。
  - `TodoMapper extends BaseMapper<Todo>`：后续 Service 依赖 `todoMapper.insert(todo)`。

- [ ] **Step 1: 创建迁移 SQL**

创建 `src/main/resources/db/migration/V2__add_todo.sql`：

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

- [ ] **Step 2: 创建 Todo 实体**

创建 `src/main/java/com/example/orgmgmt/entity/Todo.java`（模式对齐 `entity/Employee.java`，不含 `@Version`）：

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

- [ ] **Step 3: 创建 TodoMapper**

创建 `src/main/java/com/example/orgmgmt/mapper/TodoMapper.java`（模式对齐 `mapper/EmployeeMapper.java`）：

```java
package com.example.orgmgmt.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.orgmgmt.entity.Todo;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface TodoMapper extends BaseMapper<Todo> {
}
```

- [ ] **Step 4: 编译验证**

Run: `mvn -q compile`
Expected: BUILD SUCCESS（无编译错误）

- [ ] **Step 5: Commit**

```bash
git add src/main/resources/db/migration/V2__add_todo.sql \
        src/main/java/com/example/orgmgmt/entity/Todo.java \
        src/main/java/com/example/orgmgmt/mapper/TodoMapper.java
git commit -m "feat: add todo table migration, entity and mapper"
```

---

### Task 2: DTO + Service（TDD）

**Files:**
- Create: `src/main/java/com/example/orgmgmt/dto/TodoCreateRequest.java`
- Create: `src/main/java/com/example/orgmgmt/dto/TodoVO.java`
- Create: `src/main/java/com/example/orgmgmt/service/TodoService.java`
- Create: `src/main/java/com/example/orgmgmt/service/impl/TodoServiceImpl.java`
- Test: `src/test/java/com/example/orgmgmt/service/TodoServiceImplTest.java`

**Interfaces:**
- Consumes: Task 1 的 `Todo` 实体与 `TodoMapper.insert(Todo)`。
- Produces:
  - `TodoCreateRequest`：`String getName()` / `String getDescription()`，带校验注解。
  - `TodoVO`：`Long getId()`、`String getName()`、`String getDescription()`、`String getStatus()`、`LocalDateTime getCreateTime()`。
  - `TodoService`：`TodoVO create(TodoCreateRequest request)`。Task 3 的 Controller 只依赖此方法签名。

- [ ] **Step 1: 写失败测试**

创建 `src/test/java/com/example/orgmgmt/service/TodoServiceImplTest.java`。工程无 Controller 测试先例（spec 第 6 节「如工程已有同类测试模式」不满足），故仅做 Service 层单测，且**测试范围从简**：1 个创建成功用例（覆盖 name 落库、status 默认 TODO）+ 1 个 name 必填校验用例，足以守住本期最小闭环；超长/边界值校验交给 Bean Validation 注解本身与 GlobalExceptionHandler，不再逐一单测。Mockito 模拟 `TodoMapper`（模式对齐 `DepartmentServiceImplTest`），Bean Validation 直接用 `Validator` 断言 DTO 约束。

```java
package com.example.orgmgmt.service;

import com.example.orgmgmt.dto.TodoCreateRequest;
import com.example.orgmgmt.dto.TodoVO;
import com.example.orgmgmt.entity.Todo;
import com.example.orgmgmt.mapper.TodoMapper;
import com.example.orgmgmt.service.impl.TodoServiceImpl;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

/**
 * TodoServiceImpl 单元测试
 *
 * 使用 Mockito 模拟 TodoMapper，不连接真实数据库。
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("TodoServiceImpl 单元测试")
class TodoServiceImplTest {

    @Mock
    private TodoMapper todoMapper;

    @InjectMocks
    private TodoServiceImpl todoService;

    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @BeforeEach
    void setUp() {
        // 模拟 insert 后 id 被回填
        lenient().when(todoMapper.insert(any(Todo.class))).thenAnswer(invocation -> {
            Todo todo = invocation.getArgument(0);
            todo.setId(1L);
            return 1;
        });
    }

    @Test
    @DisplayName("创建成功：name 落库、status 默认 TODO、返回完整 TodoVO")
    void create_success() {
        TodoCreateRequest request = new TodoCreateRequest();
        request.setName("写周报");
        request.setDescription("本周工作总结");

        TodoVO vo = todoService.create(request);

        assertEquals(1L, vo.getId());
        assertEquals("写周报", vo.getName());
        assertEquals("本周工作总结", vo.getDescription());
        assertEquals("TODO", vo.getStatus());

        ArgumentCaptor<Todo> captor = ArgumentCaptor.forClass(Todo.class);
        org.mockito.Mockito.verify(todoMapper).insert(captor.capture());
        Todo saved = captor.getValue();
        assertEquals("写周报", saved.getName());
        assertEquals("TODO", saved.getStatus());
    }

    @Test
    @DisplayName("name 为空白时校验失败")
    void validate_nameBlank() {
        TodoCreateRequest request = new TodoCreateRequest();
        request.setName("  ");

        Set<ConstraintViolation<TodoCreateRequest>> violations = validator.validate(request);

        assertFalse(violations.isEmpty());
        assertTrue(violations.stream().anyMatch(v -> v.getPropertyPath().toString().equals("name")));
    }
}
```

- [ ] **Step 2: 运行测试确认失败**

Run: `mvn -q test -Dtest=TodoServiceImplTest`
Expected: 编译失败 / 测试失败，提示 `TodoCreateRequest`、`TodoVO`、`TodoServiceImpl` 不存在

- [ ] **Step 3: 创建 TodoCreateRequest**

创建 `src/main/java/com/example/orgmgmt/dto/TodoCreateRequest.java`（模式对齐 `DepartmentCreateRequest.java`）：

```java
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
```

- [ ] **Step 4: 创建 TodoVO**

创建 `src/main/java/com/example/orgmgmt/dto/TodoVO.java`（模式对齐 `EmployeeVO.java`）：

```java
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
```

- [ ] **Step 5: 创建 TodoService 接口**

创建 `src/main/java/com/example/orgmgmt/service/TodoService.java`：

```java
package com.example.orgmgmt.service;

import com.example.orgmgmt.dto.TodoCreateRequest;
import com.example.orgmgmt.dto.TodoVO;

/**
 * 待办事项服务
 */
public interface TodoService {

    /**
     * 新建待办事项，status 固定写入 TODO
     */
    TodoVO create(TodoCreateRequest request);
}
```

- [ ] **Step 6: 创建 TodoServiceImpl**

创建 `src/main/java/com/example/orgmgmt/service/impl/TodoServiceImpl.java`（模式对齐 `DepartmentServiceImpl.java` 的注解与构造注入风格）：

```java
package com.example.orgmgmt.service.impl;

import com.example.orgmgmt.dto.TodoCreateRequest;
import com.example.orgmgmt.dto.TodoVO;
import com.example.orgmgmt.entity.Todo;
import com.example.orgmgmt.mapper.TodoMapper;
import com.example.orgmgmt.service.TodoService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * 待办事项服务实现
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class TodoServiceImpl implements TodoService {

    /** 创建时固定写入的状态，DONE 为后续扩展预留 */
    private static final String STATUS_TODO = "TODO";

    private final TodoMapper todoMapper;

    @Override
    public TodoVO create(TodoCreateRequest request) {
        Todo todo = new Todo();
        todo.setName(request.getName());
        todo.setDescription(request.getDescription());
        todo.setStatus(STATUS_TODO);
        todoMapper.insert(todo);
        log.info("创建待办事项成功, id={}, name={}", todo.getId(), todo.getName());
        return convertToVO(todo);
    }

    private TodoVO convertToVO(Todo todo) {
        TodoVO vo = new TodoVO();
        vo.setId(todo.getId());
        vo.setName(todo.getName());
        vo.setDescription(todo.getDescription());
        vo.setStatus(todo.getStatus());
        vo.setCreateTime(todo.getCreateTime());
        return vo;
    }
}
```

- [ ] **Step 7: 运行测试确认通过**

Run: `mvn -q test -Dtest=TodoServiceImplTest`
Expected: 2 个测试全部 PASS

- [ ] **Step 8: Commit**

```bash
git add src/main/java/com/example/orgmgmt/dto/TodoCreateRequest.java \
        src/main/java/com/example/orgmgmt/dto/TodoVO.java \
        src/main/java/com/example/orgmgmt/service/TodoService.java \
        src/main/java/com/example/orgmgmt/service/impl/TodoServiceImpl.java \
        src/test/java/com/example/orgmgmt/service/TodoServiceImplTest.java
git commit -m "feat: add todo create service with validation"
```

---

### Task 3: TodoController（POST /api/todos）

**Files:**
- Create: `src/main/java/com/example/orgmgmt/controller/TodoController.java`

**Interfaces:**
- Consumes: Task 2 的 `TodoService.create(TodoCreateRequest)`（返回 `TodoVO`）、`TodoCreateRequest`、`TodoVO`。
- Produces: HTTP 端点 `POST /api/todos`，请求体 JSON `{ "name": "...", "description": "..." }`，成功返回 `ApiResponse<TodoVO>`（code=200），校验失败由现有 `GlobalExceptionHandler` 返回 400。

- [ ] **Step 1: 创建 TodoController**

创建 `src/main/java/com/example/orgmgmt/controller/TodoController.java`（模式对齐 `DepartmentController.java`；按 spec 第 4 节不加 `@PreAuthorize`，沿用全局认证规则）：

```java
package com.example.orgmgmt.controller;

import com.example.orgmgmt.common.ApiResponse;
import com.example.orgmgmt.dto.TodoCreateRequest;
import com.example.orgmgmt.dto.TodoVO;
import com.example.orgmgmt.service.TodoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

/**
 * 待办事项控制器
 */
@RestController
@RequestMapping("/api/todos")
@RequiredArgsConstructor
public class TodoController {

    private final TodoService todoService;

    /**
     * 新建待办事项
     */
    @PostMapping
    public ApiResponse<TodoVO> create(@Valid @RequestBody TodoCreateRequest request) {
        TodoVO vo = todoService.create(request);
        return ApiResponse.success(vo);
    }
}
```

- [ ] **Step 2: 全量回归**

Run: `mvn -q test`
Expected: 全部测试 PASS（含既有 `EmployeeServiceImplTest`、`DepartmentServiceImplTest`，确认未破坏既有功能）

- [ ] **Step 3: Commit**

```bash
git add src/main/java/com/example/orgmgmt/controller/TodoController.java
git commit -m "feat: add POST /api/todos endpoint"
```

---

## 手工冒烟（可选，需本地 MySQL）

1. 执行迁移：`mysql -uroot -p orgmgmt < src/main/resources/db/migration/V2__add_todo.sql`
2. 启动应用：`mvn spring-boot:run`
3. 调用（带上工程既有登录态/凭证）：
   `curl -X POST http://localhost:8080/api/todos -H 'Content-Type: application/json' -d '{"name":"写周报","description":"本周总结"}'`
   预期：`{"code":200,"msg":"success","data":{"id":1,"name":"写周报","description":"本周总结","status":"TODO","createTime":...}}`
4. 非法入参：`curl -X POST http://localhost:8080/api/todos -H 'Content-Type: application/json' -d '{"name":""}'`
   预期：HTTP 400，`code=400`，msg 含 `name: 事项名称不能为空`
