package com.example.orgmgmt.service.impl;

import com.example.orgmgmt.common.BusinessException;
import com.example.orgmgmt.common.Constants;
import com.example.orgmgmt.constant.TodoStatus;
import com.example.orgmgmt.dto.TodoCreateRequest;
import com.example.orgmgmt.dto.TodoItemVO;
import com.example.orgmgmt.entity.Employee;
import com.example.orgmgmt.entity.TodoItem;
import com.example.orgmgmt.mapper.EmployeeMapper;
import com.example.orgmgmt.mapper.TodoItemMapper;
import com.example.orgmgmt.service.TodoService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneId;

/**
 * 待办事项服务实现
 *
 * 业务规则（系分 5.1.3.1）：
 * - R01 title 去除首尾空白后必须非空且长度 ≤100，否则 TODO_001
 * - R02 description 长度 ≤500，未传按空串处理，否则 TODO_002
 * - R03 creator_id 必须对应存在的员工，否则 TODO_003
 * - R04 新建待办 status 固定 active，tenant_id 固定 default（服务端赋值）
 */
@Service
@RequiredArgsConstructor
public class TodoServiceImpl implements TodoService {

    private static final Logger log = LoggerFactory.getLogger(TodoServiceImpl.class);

    /** 默认租户ID（系分假设 A03：预留，本期不启用多租户逻辑） */
    private static final String DEFAULT_TENANT_ID = "default";

    /** 事项名称最大长度 */
    private static final int MAX_TITLE_LENGTH = 100;

    /** 事项描述最大长度 */
    private static final int MAX_DESCRIPTION_LENGTH = 500;

    /** 业务统一时区，避免 JVM 默认时区漂移导致落库时间不一致 */
    private static final ZoneId BUSINESS_ZONE_ID = ZoneId.of("Asia/Shanghai");

    private final TodoItemMapper todoItemMapper;
    private final EmployeeMapper employeeMapper;

    @Override
    public TodoItemVO create(TodoCreateRequest request) {
        // R01：事项名称校验
        String title = request.getTitle() == null ? "" : request.getTitle().trim();
        if (title.isEmpty() || title.length() > MAX_TITLE_LENGTH) {
            log.warn("创建待办失败, creatorId: {}, 原因: 事项名称为空或超长", request.getCreatorId());
            throw new BusinessException(Constants.CODE_BAD_REQUEST, "TODO_001: 事项名称为空或超长");
        }

        // R02：事项描述校验，未传按空串处理
        String description = request.getDescription() == null ? "" : request.getDescription();
        if (description.length() > MAX_DESCRIPTION_LENGTH) {
            log.warn("创建待办失败, creatorId: {}, 原因: 事项描述超长", request.getCreatorId());
            throw new BusinessException(Constants.CODE_BAD_REQUEST, "TODO_002: 事项描述超长");
        }

        // R03：创建人合法性校验
        if (request.getCreatorId() == null) {
            log.warn("创建待办失败, 原因: 创建人身份缺失");
            throw new BusinessException(Constants.CODE_BAD_REQUEST, "TODO_003: 创建人身份缺失或非法");
        }
        Employee creator = employeeMapper.selectById(request.getCreatorId());
        if (creator == null) {
            log.warn("创建待办失败, creatorId: {}, 原因: 创建人不存在", request.getCreatorId());
            throw new BusinessException(Constants.CODE_BAD_REQUEST, "TODO_003: 创建人身份缺失或非法");
        }

        // R04：服务端固定赋值 status/tenantId，外部不可指定
        LocalDateTime now = LocalDateTime.now(BUSINESS_ZONE_ID);
        TodoItem todoItem = new TodoItem();
        todoItem.setTitle(title);
        todoItem.setDescription(description);
        todoItem.setCreatorId(request.getCreatorId());
        todoItem.setTenantId(DEFAULT_TENANT_ID);
        todoItem.setStatus(TodoStatus.ACTIVE.getValue());
        todoItem.setVersion(0);
        todoItem.setGmtCreate(now);
        todoItem.setGmtModified(now);

        todoItemMapper.insert(todoItem);
        log.info("创建待办成功, todoId: {}, creatorId: {}", todoItem.getId(), todoItem.getCreatorId());

        return convertToVO(todoItem);
    }

    private TodoItemVO convertToVO(TodoItem todoItem) {
        TodoItemVO vo = new TodoItemVO();
        vo.setId(todoItem.getId());
        vo.setTitle(todoItem.getTitle());
        vo.setDescription(todoItem.getDescription());
        vo.setCreatorId(todoItem.getCreatorId());
        vo.setStatus(todoItem.getStatus());
        vo.setGmtCreate(todoItem.getGmtCreate());
        return vo;
    }
}
