package com.example.orgmgmt.service;

import com.example.orgmgmt.common.BusinessException;
import com.example.orgmgmt.constant.TodoStatus;
import com.example.orgmgmt.dto.TodoCreateRequest;
import com.example.orgmgmt.dto.TodoItemVO;
import com.example.orgmgmt.entity.Employee;
import com.example.orgmgmt.entity.TodoItem;
import com.example.orgmgmt.mapper.EmployeeMapper;
import com.example.orgmgmt.mapper.TodoItemMapper;
import com.example.orgmgmt.service.impl.TodoServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * TodoServiceImpl 单元测试
 *
 * 使用 Mockito 模拟 Mapper，不连接真实数据库。
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("TodoServiceImpl 单元测试")
class TodoServiceImplTest {

    @Mock
    private TodoItemMapper todoItemMapper;

    @Mock
    private EmployeeMapper employeeMapper;

    @InjectMocks
    private TodoServiceImpl todoService;

    // ==================== 辅助方法 ====================

    private TodoCreateRequest buildRequest(String title, String description, Long creatorId) {
        TodoCreateRequest req = new TodoCreateRequest();
        req.setTitle(title);
        req.setDescription(description);
        req.setCreatorId(creatorId);
        return req;
    }

    private Employee buildEmployee(Long id) {
        Employee emp = new Employee();
        emp.setId(id);
        emp.setName("张三");
        emp.setStatus("active");
        return emp;
    }

    /**
     * 模拟 insert 行为：将 id 回填到 TodoItem 对象上。
     */
    private void mockInsertTodoWithId(Long id) {
        doAnswer(invocation -> {
            TodoItem arg = invocation.getArgument(0);
            arg.setId(id);
            return 1;
        }).when(todoItemMapper).insert(any(TodoItem.class));
    }

    // ==================== create() 测试 ====================

    @Nested
    @DisplayName("create - 新增待办事项")
    class CreateTests {

        @Test
        @DisplayName("正常创建待办应成功并返回VO")
        void shouldCreateTodoSuccessfully() {
            TodoCreateRequest req = buildRequest("整理季度述职材料", "包含OKR复盘", 10001L);
            when(employeeMapper.selectById(10001L)).thenReturn(buildEmployee(10001L));
            mockInsertTodoWithId(123L);

            TodoItemVO result = todoService.create(req);

            assertNotNull(result);
            assertEquals(123L, result.getId());
            assertEquals("整理季度述职材料", result.getTitle());
            assertEquals("包含OKR复盘", result.getDescription());
            assertEquals(10001L, result.getCreatorId());
            assertEquals(TodoStatus.ACTIVE.getValue(), result.getStatus());
            assertNotNull(result.getGmtCreate());

            ArgumentCaptor<TodoItem> captor = ArgumentCaptor.forClass(TodoItem.class);
            verify(todoItemMapper).insert(captor.capture());
            TodoItem saved = captor.getValue();
            assertEquals(TodoStatus.ACTIVE.getValue(), saved.getStatus());
            assertEquals("default", saved.getTenantId());
            assertEquals(0, saved.getVersion());
        }

        @Test
        @DisplayName("标题首尾空白应被去除")
        void shouldTrimTitleWhitespace() {
            TodoCreateRequest req = buildRequest("  待办标题  ", null, 10001L);
            when(employeeMapper.selectById(10001L)).thenReturn(buildEmployee(10001L));
            mockInsertTodoWithId(1L);

            TodoItemVO result = todoService.create(req);

            assertEquals("待办标题", result.getTitle());
        }

        @Test
        @DisplayName("描述未传时应落库为空串")
        void shouldDefaultDescriptionToEmptyWhenNull() {
            TodoCreateRequest req = buildRequest("待办标题", null, 10001L);
            when(employeeMapper.selectById(10001L)).thenReturn(buildEmployee(10001L));
            mockInsertTodoWithId(1L);

            TodoItemVO result = todoService.create(req);

            assertEquals("", result.getDescription());
        }

        @Test
        @DisplayName("标题为空白字符时应抛出TODO_001")
        void shouldThrowExceptionWhenTitleBlank() {
            TodoCreateRequest req = buildRequest("   ", "desc", 10001L);

            BusinessException ex = assertThrows(BusinessException.class, () -> todoService.create(req));
            assertTrue(ex.getMsg().contains("TODO_001"));
            verify(todoItemMapper, never()).insert(any(TodoItem.class));
        }

        @Test
        @DisplayName("标题超过100字符时应抛出TODO_001")
        void shouldThrowExceptionWhenTitleTooLong() {
            TodoCreateRequest req = buildRequest("a".repeat(101), "desc", 10001L);

            BusinessException ex = assertThrows(BusinessException.class, () -> todoService.create(req));
            assertTrue(ex.getMsg().contains("TODO_001"));
            verify(todoItemMapper, never()).insert(any(TodoItem.class));
        }

        @Test
        @DisplayName("标题恰好100字符时应成功")
        void shouldCreateWhenTitleExactly100Chars() {
            TodoCreateRequest req = buildRequest("a".repeat(100), null, 10001L);
            when(employeeMapper.selectById(10001L)).thenReturn(buildEmployee(10001L));
            mockInsertTodoWithId(1L);

            TodoItemVO result = todoService.create(req);

            assertEquals(100, result.getTitle().length());
        }

        @Test
        @DisplayName("描述超过500字符时应抛出TODO_002")
        void shouldThrowExceptionWhenDescriptionTooLong() {
            TodoCreateRequest req = buildRequest("待办标题", "a".repeat(501), 10001L);

            BusinessException ex = assertThrows(BusinessException.class, () -> todoService.create(req));
            assertTrue(ex.getMsg().contains("TODO_002"));
            verify(todoItemMapper, never()).insert(any(TodoItem.class));
        }

        @Test
        @DisplayName("描述恰好500字符时应成功")
        void shouldCreateWhenDescriptionExactly500Chars() {
            TodoCreateRequest req = buildRequest("待办标题", "a".repeat(500), 10001L);
            when(employeeMapper.selectById(10001L)).thenReturn(buildEmployee(10001L));
            mockInsertTodoWithId(1L);

            TodoItemVO result = todoService.create(req);

            assertEquals(500, result.getDescription().length());
        }

        @Test
        @DisplayName("创建人ID为空时应抛出TODO_003")
        void shouldThrowExceptionWhenCreatorIdNull() {
            TodoCreateRequest req = buildRequest("待办标题", "desc", null);

            BusinessException ex = assertThrows(BusinessException.class, () -> todoService.create(req));
            assertTrue(ex.getMsg().contains("TODO_003"));
            verify(todoItemMapper, never()).insert(any(TodoItem.class));
        }

        @Test
        @DisplayName("创建人不存在时应抛出TODO_003")
        void shouldThrowExceptionWhenCreatorNotExists() {
            TodoCreateRequest req = buildRequest("待办标题", "desc", 99999L);
            when(employeeMapper.selectById(99999L)).thenReturn(null);

            BusinessException ex = assertThrows(BusinessException.class, () -> todoService.create(req));
            assertTrue(ex.getMsg().contains("TODO_003"));
            verify(todoItemMapper, never()).insert(any(TodoItem.class));
        }
    }
}
