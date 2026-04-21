package com.ssafy.aida.domain.auth.session;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import jakarta.servlet.http.HttpSession;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

class AuthSessionManagerTest {

    private AuthSessionManager authSessionManager;

    @BeforeEach
    void setUp() {
        authSessionManager = new AuthSessionManager();
    }

    @Test
    void loginStoresUserIdInSession() {
        MockHttpServletRequest request = new MockHttpServletRequest();

        authSessionManager.login(request, 1L);

        HttpSession session = request.getSession(false);
        assertThat(session).isNotNull();
        assertThat(session.getAttribute(AuthSessionManager.LOGIN_USER_ID)).isEqualTo(1L);
    }

    @Test
    void getLoginUserIdReturnsStoredUserIdAfterLogin() {
        MockHttpServletRequest request = new MockHttpServletRequest();

        authSessionManager.login(request, 1L);

        Optional<Long> loginUserId = authSessionManager.getLoginUserId(request);
        assertThat(loginUserId).contains(1L);
    }

    @Test
    void establishLoginSessionChangesSessionIdAndStoresUserId() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        String oldSessionId = request.getSession(true).getId();

        authSessionManager.establishLoginSession(request, 1L);

        HttpSession session = request.getSession(false);
        assertThat(session).isNotNull();
        assertThat(session.getId()).isNotEqualTo(oldSessionId);
        assertThat(session.getAttribute(AuthSessionManager.LOGIN_USER_ID)).isEqualTo(1L);
    }

    @Test
    void getLoginUserIdReturnsEmptyWhenSessionDoesNotExist() {
        MockHttpServletRequest request = new MockHttpServletRequest();

        Optional<Long> loginUserId = authSessionManager.getLoginUserId(request);

        assertThat(loginUserId).isEmpty();
    }

    @Test
    void getLoginUserIdDoesNotCreateSession() {
        MockHttpServletRequest request = new MockHttpServletRequest();

        authSessionManager.getLoginUserId(request);

        assertThat(request.getSession(false)).isNull();
    }

    @Test
    void getLoginUserIdReturnsEmptyWhenStoredTypeIsInvalid() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.getSession(true).setAttribute(AuthSessionManager.LOGIN_USER_ID, "1");

        Optional<Long> loginUserId = authSessionManager.getLoginUserId(request);

        assertThat(loginUserId).isEmpty();
    }

    @Test
    void loginRejectsNullUserId() {
        MockHttpServletRequest request = new MockHttpServletRequest();

        assertThatThrownBy(() -> authSessionManager.login(request, null))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("userId must not be null");
    }

    @Test
    void logoutInvalidatesExistingSession() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        authSessionManager.login(request, 1L);
        HttpSession session = request.getSession(false);

        authSessionManager.logout(request);

        assertThatThrownBy(() -> session.getAttribute(AuthSessionManager.LOGIN_USER_ID))
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void logoutDoesNothingWhenSessionDoesNotExist() {
        MockHttpServletRequest request = new MockHttpServletRequest();

        assertThatCode(() -> authSessionManager.logout(request)).doesNotThrowAnyException();
        assertThat(request.getSession(false)).isNull();
    }
}
