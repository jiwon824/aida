package com.ssafy.aida.domain.auth.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.domain.auth.dto.AuthMeResponse;
import com.ssafy.aida.domain.auth.dto.AuthUserResponse;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.auth.service.AuthService;
import com.ssafy.aida.domain.auth.session.AuthSessionManager;
import com.ssafy.aida.global.exception.BusinessException;
import com.ssafy.aida.global.exception.GlobalExceptionHandler;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private AuthService authService;

    @Mock
    private AuthSessionManager authSessionManager;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        mockMvc = MockMvcBuilders
                .standaloneSetup(new AuthController(authService, authSessionManager))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void signupReturnsCreatedUser() throws Exception {
        SignupRequest request = new SignupRequest("ssafy01", "예지", "test1234!", "test1234!");
        given(authService.signup(any(SignupRequest.class)))
                .willReturn(new AuthUserResponse(1L, "ssafy01", "예지"));

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value(201))
                .andExpect(jsonPath("$.message").value("회원가입이 완료되었습니다."))
                .andExpect(jsonPath("$.data.userId").value(1))
                .andExpect(jsonPath("$.data.loginId").value("ssafy01"))
                .andExpect(jsonPath("$.data.nickname").value("예지"));
    }

    @Test
    void signupReturnsConflictForDuplicateUser() throws Exception {
        SignupRequest request = new SignupRequest("ssafy01", "예지", "test1234!", "test1234!");
        given(authService.signup(any(SignupRequest.class)))
                .willThrow(new BusinessException(HttpStatus.CONFLICT, "이미 존재하는 데이터입니다."));

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("이미 존재하는 데이터입니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void signupReturnsBadRequestForInvalidBody() throws Exception {
        SignupRequest request = new SignupRequest("", "예지", "test1234!", "test1234!");

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("잘못된 요청입니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void loginReturnsUserInfoAndCreatesLoginSession() throws Exception {
        LoginRequest request = new LoginRequest("ssafy01", "test1234!");
        given(authService.login(any(LoginRequest.class)))
                .willReturn(new AuthUserResponse(1L, "ssafy01", "예지"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("로그인이 완료되었습니다."))
                .andExpect(jsonPath("$.data.userId").value(1))
                .andExpect(jsonPath("$.data.loginId").value("ssafy01"))
                .andExpect(jsonPath("$.data.nickname").value("예지"));

        verify(authSessionManager).establishLoginSession(any(HttpServletRequest.class), eq(1L));
    }

    @Test
    void loginReturnsUnauthorizedForInvalidCredentials() throws Exception {
        LoginRequest request = new LoginRequest("ssafy01", "wrong1234!");
        given(authService.login(any(LoginRequest.class)))
                .willThrow(new BusinessException(
                        HttpStatus.UNAUTHORIZED,
                        "아이디 또는 비밀번호가 올바르지 않습니다."
                ));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("아이디 또는 비밀번호가 올바르지 않습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void loginReturnsBadRequestForInvalidBody() throws Exception {
        LoginRequest request = new LoginRequest("", "test1234!");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("잘못된 요청입니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void meReturnsAnonymousWhenSessionDoesNotExist() throws Exception {
        given(authSessionManager.getLoginUserId(any(HttpServletRequest.class)))
                .willReturn(Optional.empty());
        given(authService.me(Optional.empty()))
                .willReturn(AuthMeResponse.anonymous());

        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("세션 확인이 완료되었습니다."))
                .andExpect(jsonPath("$.data.authenticated").value(false))
                .andExpect(jsonPath("$.data.user").doesNotExist());

        verify(authSessionManager).getLoginUserId(any(HttpServletRequest.class));
        verify(authService).me(eq(Optional.empty()));
    }

    @Test
    void meReturnsAuthenticatedUserWhenSessionUserExists() throws Exception {
        Optional<Long> loginUserId = Optional.of(1L);
        given(authSessionManager.getLoginUserId(any(HttpServletRequest.class)))
                .willReturn(loginUserId);
        given(authService.me(loginUserId))
                .willReturn(new AuthMeResponse(true, new AuthUserResponse(1L, "ssafy01", "예지")));

        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("세션 확인이 완료되었습니다."))
                .andExpect(jsonPath("$.data.authenticated").value(true))
                .andExpect(jsonPath("$.data.user.userId").value(1))
                .andExpect(jsonPath("$.data.user.loginId").value("ssafy01"))
                .andExpect(jsonPath("$.data.user.nickname").value("예지"));

        verify(authSessionManager).getLoginUserId(any(HttpServletRequest.class));
        verify(authService).me(eq(loginUserId));
    }

    @Test
    void logoutReturnsOkAndExpiresSessionCookieWhenSessionExists() throws Exception {
        given(authSessionManager.getLoginUserId(any(HttpServletRequest.class)))
                .willReturn(Optional.of(1L));

        mockMvc.perform(post("/api/auth/logout"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("로그아웃이 완료되었습니다."))
                .andExpect(jsonPath("$.data.loggedOut").value(true))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("AIDASESSION=")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("Path=/")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("Max-Age=0")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("HttpOnly")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("SameSite=Lax")));

        verify(authSessionManager).getLoginUserId(any(HttpServletRequest.class));
        verify(authSessionManager).logout(any(HttpServletRequest.class));
    }

    @Test
    void logoutReturnsUnauthorizedWhenSessionDoesNotExist() throws Exception {
        given(authSessionManager.getLoginUserId(any(HttpServletRequest.class)))
                .willReturn(Optional.empty());

        mockMvc.perform(post("/api/auth/logout"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("인증이 필요합니다."))
                .andExpect(jsonPath("$.data").doesNotExist())
                .andExpect(header().doesNotExist(HttpHeaders.SET_COOKIE));

        verify(authSessionManager).getLoginUserId(any(HttpServletRequest.class));
        verify(authSessionManager, never()).logout(any(HttpServletRequest.class));
    }
}
