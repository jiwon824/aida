package com.ssafy.aida.domain.auth.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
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
import com.ssafy.aida.domain.auth.dto.NicknameAvailabilityResponse;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.auth.service.AuthService;
import com.ssafy.aida.domain.auth.session.AuthSessionManager;
import com.ssafy.aida.domain.user.dto.SelectedCharacterResponse;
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
        SignupRequest request = new SignupRequest("예지", "1234", "1234", 2L);
        given(authService.signup(any(SignupRequest.class)))
                .willReturn(new AuthUserResponse(1L, "예지", selectedCharacter()));

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value(201))
                .andExpect(jsonPath("$.message").value("회원가입이 완료되었습니다."))
                .andExpect(jsonPath("$.data.userId").value(1))
                .andExpect(jsonPath("$.data.loginId").doesNotExist())
                .andExpect(jsonPath("$.data.nickname").value("예지"))
                .andExpect(jsonPath("$.data.selectedCharacter.characterId").value(2))
                .andExpect(jsonPath("$.data.selectedCharacter.name").value("토끼"))
                .andExpect(jsonPath("$.data.selectedCharacter.imageUrl").value("/images/characters/rabbit.png"));
    }

    @Test
    void checkNicknameAvailabilityReturnsAvailability() throws Exception {
        given(authService.checkNicknameAvailability("tester"))
                .willReturn(new NicknameAvailabilityResponse("tester", true));

        mockMvc.perform(get("/api/auth/nickname/available")
                        .param("nickname", "tester"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("Nickname availability checked."))
                .andExpect(jsonPath("$.data.nickname").value("tester"))
                .andExpect(jsonPath("$.data.available").value(true));
    }

    @Test
    void signupReturnsConflictForDuplicateUser() throws Exception {
        SignupRequest request = new SignupRequest("예지", "1234", "1234", 2L);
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
        SignupRequest request = new SignupRequest("", "1234", "1234", 2L);

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("잘못된 요청입니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void signupReturnsBadRequestForNonPinPassword() throws Exception {
        SignupRequest request = new SignupRequest("예지", "12345", "12345", 2L);

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("잘못된 요청입니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void signupReturnsBadRequestForPasswordConfirmMismatch() throws Exception {
        SignupRequest request = new SignupRequest("예지", "1234", "4321", 2L);
        given(authService.signup(any(SignupRequest.class)))
                .willThrow(new BusinessException(HttpStatus.BAD_REQUEST, "잘못된 요청입니다."));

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
        LoginRequest request = new LoginRequest("예지", "1234");
        given(authService.login(any(LoginRequest.class)))
                .willReturn(new AuthUserResponse(1L, "예지", selectedCharacter()));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("로그인이 완료되었습니다."))
                .andExpect(jsonPath("$.data.userId").value(1))
                .andExpect(jsonPath("$.data.loginId").doesNotExist())
                .andExpect(jsonPath("$.data.nickname").value("예지"))
                .andExpect(jsonPath("$.data.selectedCharacter.characterId").value(2));

        verify(authSessionManager).establishLoginSession(any(HttpServletRequest.class), eq(1L));
    }

    @Test
    void loginReturnsUnauthorizedForInvalidCredentials() throws Exception {
        LoginRequest request = new LoginRequest("예지", "4321");
        given(authService.login(any(LoginRequest.class)))
                .willThrow(new BusinessException(
                        HttpStatus.UNAUTHORIZED,
                        "닉네임 또는 비밀번호가 올바르지 않습니다."
                ));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").value("닉네임 또는 비밀번호가 올바르지 않습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void loginReturnsBadRequestForInvalidBody() throws Exception {
        LoginRequest request = new LoginRequest("", "1234");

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
                .willReturn(new AuthMeResponse(true, new AuthUserResponse(1L, "예지", selectedCharacter())));

        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value(200))
                .andExpect(jsonPath("$.message").value("세션 확인이 완료되었습니다."))
                .andExpect(jsonPath("$.data.authenticated").value(true))
                .andExpect(jsonPath("$.data.user.userId").value(1))
                .andExpect(jsonPath("$.data.user.loginId").doesNotExist())
                .andExpect(jsonPath("$.data.user.nickname").value("예지"))
                .andExpect(jsonPath("$.data.user.selectedCharacter.characterId").value(2));

        verify(authSessionManager).getLoginUserId(any(HttpServletRequest.class));
        verify(authService).me(eq(loginUserId));
    }

    @Test
    void logoutReturnsOkAndExpiresSessionCookieWhenSessionExists() throws Exception {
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

        verify(authSessionManager).logout(any(HttpServletRequest.class));
    }

    @Test
    void signupReturnsBadRequestWhenSelectedCharacterIdIsMissing() throws Exception {
        String requestBody = """
                {
                  "nickname": "예지",
                  "password": "1234",
                  "passwordConfirm": "1234"
                }
                """;

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("잘못된 요청입니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    @Test
    void signupReturnsNotFoundForInvalidSelectedCharacter() throws Exception {
        SignupRequest request = new SignupRequest("예지", "1234", "1234", 404L);
        given(authService.signup(any(SignupRequest.class)))
                .willThrow(new BusinessException(HttpStatus.NOT_FOUND, "대상을 찾을 수 없습니다."));

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("대상을 찾을 수 없습니다."))
                .andExpect(jsonPath("$.data").doesNotExist());
    }

    private SelectedCharacterResponse selectedCharacter() {
        return SelectedCharacterResponse.from(2L, "토끼", "/images/characters/rabbit.png");
    }
}
