package com.ssafy.aida.domain.auth.session;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import java.util.Optional;
import org.springframework.stereotype.Component;

@Component
public class AuthSessionManager {

    public static final String LOGIN_USER_ID = "LOGIN_USER_ID";

    public void login(HttpServletRequest request, Long userId) {
        validateUserId(userId);

        HttpSession session = request.getSession(true);
        session.setAttribute(LOGIN_USER_ID, userId);
    }

    public void establishLoginSession(HttpServletRequest request, Long userId) {
        validateUserId(userId);

        HttpSession session = request.getSession(true);
        request.changeSessionId();
        session.setAttribute(LOGIN_USER_ID, userId);
    }

    private void validateUserId(Long userId) {
        if (userId == null) {
            throw new IllegalArgumentException("userId must not be null");
        }
    }

    public Optional<Long> getLoginUserId(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null) {
            return Optional.empty();
        }

        Object value = session.getAttribute(LOGIN_USER_ID);
        if (value instanceof Long userId) {
            return Optional.of(userId);
        }

        return Optional.empty();
    }

    public void logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }
}
