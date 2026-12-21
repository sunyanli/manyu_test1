package com.personal.space.todo.dao.mapper;

import com.personal.space.todo.dao.entity.TodoItemDO;

/**
 * 待办事项表数据访问接口。
 *
 * @author AiWork
 */
public interface TodoItemMapper {

    /**
     * 插入一条待办事项记录，回填自增主键 id 与数据库创建时间 gmtCreate。
     *
     * @param todoItem 待办事项数据对象
     * @return 影响行数，成功为 1
     */
    int insert(TodoItemDO todoItem);
}
