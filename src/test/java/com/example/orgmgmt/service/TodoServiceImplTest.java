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
import static org.mockito.Mockito.*;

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
        verify(todoMapper).insert(captor.capture());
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
