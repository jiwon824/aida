package com.ssafy.aida.domain.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;

import com.ssafy.aida.domain.auth.dto.AuthUserResponse;
import com.ssafy.aida.domain.auth.dto.AuthMeResponse;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.user.entity.User;
import com.ssafy.aida.domain.user.repository.UserRepository;
import com.ssafy.aida.global.exception.BusinessException;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    private static final String LOGIN_FAILURE_MESSAGE = "아이디 또는 비밀번호가 올바르지 않습니다.";

    @Mock
    private UserRepository userRepository;

    private AuthService authService;
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        authService = new AuthService(userRepository, passwordEncoder);
    }

    @Test
    void signupCreatesUserWithEncodedPassword() {
        SignupRequest request = new SignupRequest("ssafy01", "예지", "test1234!", "test1234!");
        given(userRepository.existsByLoginId("ssafy01")).willReturn(false);
        given(userRepository.existsByNickname("예지")).willReturn(false);
        given(userRepository.save(any(User.class))).willAnswer(invocation -> {
            User user = invocation.getArgument(0);
            ReflectionTestUtils.setField(user, "id", 1L);
            return user;
        });

        AuthUserResponse response = authService.signup(request);

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User savedUser = userCaptor.getValue();

        assertThat(response.userId()).isEqualTo(1L);
        assertThat(response.loginId()).isEqualTo("ssafy01");
        assertThat(response.nickname()).isEqualTo("예지");
        assertThat(savedUser.getPasswordHash()).isNotEqualTo("test1234!");
        assertThat(passwordEncoder.matches("test1234!", savedUser.getPasswordHash())).isTrue();
    }

    @Test
    void signupRejectsDuplicateLoginId() {
        SignupRequest request = new SignupRequest("ssafy01", "예지", "test1234!", "test1234!");
        given(userRepository.existsByLoginId("ssafy01")).willReturn(true);

        assertThatThrownBy(() -> authService.signup(request))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void signupRejectsDuplicateNickname() {
        SignupRequest request = new SignupRequest("ssafy01", "예지", "test1234!", "test1234!");
        given(userRepository.existsByLoginId("ssafy01")).willReturn(false);
        given(userRepository.existsByNickname("예지")).willReturn(true);

        assertThatThrownBy(() -> authService.signup(request))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void signupRejectsPasswordConfirmMismatch() {
        SignupRequest request = new SignupRequest("ssafy01", "예지", "test1234!", "wrong1234!");

        assertThatThrownBy(() -> authService.signup(request))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY);
    }

    @Test
    void loginReturnsUserInfoAndUpdatesLastLoginAt() {
        LoginRequest request = new LoginRequest("ssafy01", "test1234!");
        User user = new User("ssafy01", "예지", passwordEncoder.encode("test1234!"));
        ReflectionTestUtils.setField(user, "id", 1L);
        given(userRepository.findByLoginId("ssafy01")).willReturn(Optional.of(user));

        AuthUserResponse response = authService.login(request);

        assertThat(response.userId()).isEqualTo(1L);
        assertThat(response.loginId()).isEqualTo("ssafy01");
        assertThat(response.nickname()).isEqualTo("예지");
        assertThat(user.getLastLoginAt()).isNotNull();
    }

    @Test
    void loginRejectsUnknownLoginIdWithUnifiedMessage() {
        LoginRequest request = new LoginRequest("unknown", "test1234!");
        given(userRepository.findByLoginId("unknown")).willReturn(Optional.empty());

        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(BusinessException.class)
                .hasMessage(LOGIN_FAILURE_MESSAGE)
                .extracting("status")
                .isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void loginRejectsWrongPasswordWithUnifiedMessageAndDoesNotUpdateLastLoginAt() {
        LoginRequest request = new LoginRequest("ssafy01", "wrong1234!");
        User user = new User("ssafy01", "예지", passwordEncoder.encode("test1234!"));
        ReflectionTestUtils.setField(user, "id", 1L);
        given(userRepository.findByLoginId("ssafy01")).willReturn(Optional.of(user));

        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(BusinessException.class)
                .hasMessage(LOGIN_FAILURE_MESSAGE)
                .extracting("status")
                .isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(user.getLastLoginAt()).isNull();
    }

    @Test
    void meReturnsAnonymousWhenLoginUserIdIsEmpty() {
        AuthMeResponse response = authService.me(Optional.empty());

        assertThat(response.authenticated()).isFalse();
        assertThat(response.user()).isNull();
    }

    @Test
    void meReturnsAuthenticatedUserWhenSessionUserExists() {
        User user = new User("ssafy01", "예지", passwordEncoder.encode("test1234!"));
        ReflectionTestUtils.setField(user, "id", 1L);
        given(userRepository.findById(1L)).willReturn(Optional.of(user));

        AuthMeResponse response = authService.me(Optional.of(1L));

        assertThat(response.authenticated()).isTrue();
        assertThat(response.user()).isNotNull();
        assertThat(response.user().userId()).isEqualTo(1L);
        assertThat(response.user().loginId()).isEqualTo("ssafy01");
        assertThat(response.user().nickname()).isEqualTo("예지");
    }

    @Test
    void meReturnsAnonymousWhenSessionUserDoesNotExist() {
        given(userRepository.findById(999L)).willReturn(Optional.empty());

        AuthMeResponse response = authService.me(Optional.of(999L));

        assertThat(response.authenticated()).isFalse();
        assertThat(response.user()).isNull();
    }
}
