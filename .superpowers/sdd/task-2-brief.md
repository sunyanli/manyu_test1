# Task 2: DTO + Service（TDD）

所属项目：orgmgmt 单体工程新增 `todo` 模块（仅「新建待办」最小闭环）。本任务在 Task 1（已存在 `Todo` 实体、`TodoMapper extends BaseMapper<Todo>`、`todoMapper.insert(Todo)`）之上实现业务层。

**Files:**
- Create: `src/main/java/com/example/orgmgmt/dto/TodoCreateRequest.java`
- Create: `src/main/java/com/example/orgmgmt/dto/TodoVO.java`
- Create: `src/main/java/com/example/orgmgmt/service/TodoService.java`
- Create: `src/main/java/com/example/orgmgmt/service/impl/TodoServiceImpl.java`
- Test: `src/test/java/com/example/orgmgmt/service/TodoServiceImplTest.java`

**Consumes:** Task 1 的 `Todo` 实体（Lombok `@Data`，getter/setter 齐全）与 `TodoMapper.insert(Todo)`。

**Produces:**
- `TodoCreateRequest`：`String getName()` / `String getDescription()`，带校验注解。
- `TodoVO`：`Long getId()`、`String getName()`、`String getDescription()`、`String getStatus()`、`LocalDateTime getCreateTime()`。
- `TodoService`：`TodoVO create(TodoCreateRequest request)`。Task 3 的 Controller 只依赖此方法签名。

## Step 1: 先写测试（内容逐字使用）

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

注意：测试中 `lenient()` 需静态导入或写成 `org.mockito.Mockito.lenient()`——按 `DepartmentServiceImplTest` 的现有导入风格处理（先读该测试文件对齐 import 惯例，必要时补充 `import static org.mockito.Mockito.lenient;`）。

## Step 2: 运行 `mvn -q test -Dtest=TodoServiceImplTest` 确认失败（类不存在）

## Step 3-6: 创建 4 个主代码文件（内容逐字使用）

`TodoCreateRequest.java`：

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

`TodoVO.java`：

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

`TodoService.java`：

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

`TodoServiceImpl.java`：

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

## Step 7: 运行 `mvn -q test -Dtest=TodoServiceImplTest`，Expected: 2 个测试全部 PASS

## Step 8: Commit ——【跳过】禁止 Git 写操作，不执行 git commit。

## 全局约束（绑定）

- 不修改任何既有业务代码文件；仅新增上述 5 个文件（如与既有文件冲突则说明）。
- 状态字段 `status` 由 Service 显式写入 `"TODO"`；本期不暴露状态修改能力。
- `name` 必填 ≤100；`description` 选填 ≤500。
- 数据归属：全局共享池，不记录创建人/所属人。
- 权限：不新增 `@PreAuthorize`，不修改 `SecurityConfig`。
