package com.personal.space.todo.service.impl;

import com.personal.space.common.exception.BizException;
import com.personal.space.todo.common.enums.TodoErrorCodeEnum;
import com.personal.space.todo.common.enums.TodoStatusEnum;
import com.personal.space.todo.dao.entity.TodoItemDO;
import com.personal.space.todo.dao.mapper.TodoItemMapper;
import com.personal.space.todo.service.dto.TodoCreateParam;
import com.personal.space.todo.service.dto.TodoCreateResult;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataAccessResourceFailureException;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

/**
 * {@link TodoServiceImpl} 单元测试。
 *
 * @author AiWork
 */
@ExtendWith(MockitoExtension.class)
class TodoServiceImplTest {

    @Mock
    private TodoItemMapper todoItemMapper;

    @InjectMocks
    private TodoServiceImpl todoService;

    // ==================== create 测试 ====================

    @Test
    void should_returnResult_when_validParam() {
        // Arrange
        TodoCreateParam param = buildParam("整理周报", "汇总本周个人空间相关进展");
        LocalDateTime now = LocalDateTime.of(2026, 12, 21, 10, 0, 0);
        doAnswer(invocation -> {
            TodoItemDO todoItem = invocation.getArgument(0);
            todoItem.setId(1001L);
            todoItem.setGmtCreate(now);
            return 1;
        }).when(todoItemMapper).insert(any(TodoItemDO.class));

        // Act
        TodoCreateResult result = todoService.create(param);

        // Assert
        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(1001L);
        assertThat(result.getTitle()).isEqualTo("整理周报");
        assertThat(result.getDescription()).isEqualTo("汇总本周个人空间相关进展");
        assertThat(result.getStatus()).isEqualTo(TodoStatusEnum.TODO.name());
        assertThat(result.getGmtCreate()).isEqualTo(now);
        verify(todoItemMapper, times(1)).insert(any(TodoItemDO.class));
    }

    @Test
    void should_trimTitleAndDefaultDescription_when_titleHasBlankAndDescriptionNull() {
        // Arrange
        TodoCreateParam param = buildParam("  整理周报  ", null);
        doAnswer(invocation -> {
            TodoItemDO todoItem = invocation.getArgument(0);
            todoItem.setId(1002L);
            todoItem.setGmtCreate(LocalDateTime.of(2026, 12, 21, 10, 30, 0));
            return 1;
        }).when(todoItemMapper).insert(any(TodoItemDO.class));

        // Act
        TodoCreateResult result = todoService.create(param);

        // Assert
        ArgumentCaptor<TodoItemDO> captor = ArgumentCaptor.forClass(TodoItemDO.class);
        verify(todoItemMapper).insert(captor.capture());
        TodoItemDO inserted = captor.getValue();
        assertThat(inserted.getTitle()).isEqualTo("整理周报");
        assertThat(inserted.getDescription()).isEmpty();
        assertThat(inserted.getStatus()).isEqualTo(TodoStatusEnum.TODO.name());
        assertThat(inserted.getTenantId()).isEqualTo("tenantA");
        assertThat(inserted.getUserId()).isEqualTo("user001");
        assertThat(result.getDescription()).isEmpty();
    }

    @Test
    void should_throwBizException_when_paramNull() {
        // Act & Assert
        assertThatThrownBy(() -> todoService.create(null))
                .isInstanceOf(BizException.class)
                .extracting("code")
                .isEqualTo(TodoErrorCodeEnum.PARAM_INVALID.getCode());
    }

    @Test
    void should_throwBizException_when_titleBlank() {
        // Arrange：R01 边界，title 全空白去空格后为空
        TodoCreateParam param = buildParam(" ", "描述");

        // Act & Assert
        assertThatThrownBy(() -> todoService.create(param))
                .isInstanceOf(BizException.class)
                .extracting("code")
                .isEqualTo(TodoErrorCodeEnum.PARAM_INVALID.getCode());
    }

    @Test
    void should_throwBizException_when_ownerMissing() {
        // Arrange：归属人必须取自登录上下文，缺失时视为未登录
        TodoCreateParam param = buildParam("整理周报", "描述");
        param.setUserId(" ");

        // Act & Assert
        assertThatThrownBy(() -> todoService.create(param))
                .isInstanceOf(BizException.class)
                .extracting("code")
                .isEqualTo(TodoErrorCodeEnum.UNAUTHORIZED.getCode());
    }

    @Test
    void should_throwBizException_when_insertFail() {
        // Arrange
        TodoCreateParam param = buildParam("整理周报", "描述");
        doThrow(new DataAccessResourceFailureException("connection refused"))
                .when(todoItemMapper).insert(any(TodoItemDO.class));

        // Act & Assert
        assertThatThrownBy(() -> todoService.create(param))
                .isInstanceOf(BizException.class)
                .extracting("code")
                .isEqualTo(TodoErrorCodeEnum.SYSTEM_ERROR.getCode());
    }

    private TodoCreateParam buildParam(String title, String description) {
        TodoCreateParam param = new TodoCreateParam();
        param.setTenantId("tenantA");
        param.setUserId("user001");
        param.setTitle(title);
        param.setDescription(description);
        return param;
    }
}
