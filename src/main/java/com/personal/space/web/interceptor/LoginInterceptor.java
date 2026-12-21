package com.personal.space.web.interceptor;

import com.personal.space.common.context.LoginUser;
import com.personal.space.common.context.LoginUserContext;
import com.personal.space.common.exception.BizException;
import com.personal.space.todo.common.enums.TodoErrorCodeEnum;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * 登录态拦截器。
 * 生产环境由公司统一登录组件解析会话后注入身份头；
 * 本实现从请求头读取 tenantId/userId 作为统一登录组件的接入占位，缺失即未登录（TODO_002）。
 * <p>
 * ⚠️ 安全警示（CR S8.1/G14.2，P1 遗留项）：占位实现直接信任客户端可伪造的身份头，
 * 若应用可被绕过网关直连则存在水平越权写入风险。上线前必须替换为统一登录组件的会话解析结果，
 * 业务代码零改动（见 impl.md 遗留 #1）。
 *
 * @author AiWork
 */
@Component
public class LoginInterceptor implements HandlerInterceptor {

    /** 统一登录组件透传的租户标识头 */
    public static final String HEADER_TENANT_ID = "X-Tenant-Id";

    /** 统一登录组件透传的用户标识头 */
    public static final String HEADER_USER_ID = "X-User-Id";

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String tenantId = request.getHeader(HEADER_TENANT_ID);
        String userId = request.getHeader(HEADER_USER_ID);
        if (!StringUtils.hasText(tenantId) || !StringUtils.hasText(userId)) {
            throw new BizException(TodoErrorCodeEnum.UNAUTHORIZED.getCode(),
                    TodoErrorCodeEnum.UNAUTHORIZED.getMsg());
        }
        LoginUserContext.set(new LoginUser(tenantId, userId));
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response,
                                Object handler, Exception ex) {
        // 防止线程池复用导致上下文串号
        LoginUserContext.clear();
    }
}
