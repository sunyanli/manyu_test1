package com.personal.space;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 个人空间应用启动类。
 *
 * @author AiWork
 */
@SpringBootApplication
@MapperScan("com.personal.space.todo.dao.mapper")
public class PersonalSpaceApplication {

    public static void main(String[] args) {
        SpringApplication.run(PersonalSpaceApplication.class, args);
    }
}
