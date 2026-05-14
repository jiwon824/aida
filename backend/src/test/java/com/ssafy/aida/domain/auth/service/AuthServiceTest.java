package com.ssafy.aida.domain.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;

import com.ssafy.aida.domain.auth.dto.AuthUserResponse;
import com.ssafy.aida.domain.auth.dto.AuthMeResponse;
import com.ssafy.aida.domain.auth.dto.LoginRequest;
import com.ssafy.aida.domain.auth.dto.NicknameAvailabilityResponse;
import com.ssafy.aida.domain.auth.dto.SignupRequest;
import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
import com.ssafy.aida.domain.user.dto.SelectedCharacterResponse;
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

    private static final String LOGIN_FAILURE_MESSAGE = "닉네임 또는 비밀번호가 올바르지 않습니다.";

    @Mock
    private UserRepository userRepository;

    @Mock
    private CharacterRepository characterRepository;

    private AuthService authService;
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        authService = new AuthService(userRepository, characterRepository, passwordEncoder);
    }

    @Test
    void signupCreatesUserWithEncodedPasswordAndSelectedCharacter() {
        SignupRequest request = new SignupRequest("예지", "1234", "1234", 2L);
        Character character = character(2L);
        given(userRepository.existsByNickname("예지")).willReturn(false);
        given(characterRepository.findByIdAndIsActiveTrue(2L)).willReturn(Optional.of(character));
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
        assertThat(response.nickname()).isEqualTo("예지");
        assertThat(response.selectedCharacter()).isEqualTo(SelectedCharacterResponse.from(
                2L,
                "토끼",
                "/images/characters/rabbit.png"
        ));
        assertThat(savedUser.getSelectedCharacterId()).isEqualTo(2L);
        assertThat(savedUser.getPasswordHash()).isNotEqualTo("1234");
        assertThat(passwordEncoder.matches("1234", savedUser.getPasswordHash())).isTrue();
    }

    @Test
    void signupRejectsDuplicateNickname() {
        SignupRequest request = new SignupRequest("예지", "1234", "1234", 2L);
        given(userRepository.existsByNickname("예지")).willReturn(true);

        assertThatThrownBy(() -> authService.signup(request))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void signupRejectsPasswordConfirmMismatch() {
        SignupRequest request = new SignupRequest("예지", "1234", "4321", 2L);

        assertThatThrownBy(() -> authService.signup(request))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void signupRejectsMissingOrInactiveCharacter() {
        SignupRequest request = new SignupRequest("예지", "1234", "1234", 404L);
        given(userRepository.existsByNickname("예지")).willReturn(false);
        given(characterRepository.findByIdAndIsActiveTrue(404L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> authService.signup(request))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void checkNicknameAvailabilityReturnsAvailabilityBeforeSignup() {
        given(userRepository.existsByNickname("tester")).willReturn(false);

        NicknameAvailabilityResponse response = authService.checkNicknameAvailability(" tester ");

        assertThat(response.nickname()).isEqualTo("tester");
        assertThat(response.available()).isTrue();
    }

    @Test
    void checkNicknameAvailabilityReturnsUnavailableForDuplicateNickname() {
        given(userRepository.existsByNickname("tester")).willReturn(true);

        NicknameAvailabilityResponse response = authService.checkNicknameAvailability("tester");

        assertThat(response.nickname()).isEqualTo("tester");
        assertThat(response.available()).isFalse();
    }

    @Test
    void checkNicknameAvailabilityRejectsInvalidNicknameLength() {
        assertThatThrownBy(() -> authService.checkNicknameAvailability("a"))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void loginReturnsUserInfoAndUpdatesLastLoginAt() {
        LoginRequest request = new LoginRequest("예지", "1234");
        User user = new User("예지", passwordEncoder.encode("1234"));
        ReflectionTestUtils.setField(user, "id", 1L);
        ReflectionTestUtils.setField(user, "selectedCharacterId", 2L);
        Character character = character(2L);
        given(userRepository.findByNickname("예지")).willReturn(Optional.of(user));
        given(characterRepository.findByIdAndIsActiveTrue(2L)).willReturn(Optional.of(character));

        AuthUserResponse response = authService.login(request);

        assertThat(response.userId()).isEqualTo(1L);
        assertThat(response.nickname()).isEqualTo("예지");
        assertThat(response.selectedCharacter()).isEqualTo(SelectedCharacterResponse.from(
                2L,
                "토끼",
                "/images/characters/rabbit.png"
        ));
        assertThat(user.getLastLoginAt()).isNotNull();
    }

    @Test
    void loginReturnsUserInfoWithNullSelectedCharacterForExistingUserWithoutCharacter() {
        LoginRequest request = new LoginRequest("예지", "1234");
        User user = new User("예지", passwordEncoder.encode("1234"));
        ReflectionTestUtils.setField(user, "id", 1L);
        given(userRepository.findByNickname("예지")).willReturn(Optional.of(user));

        AuthUserResponse response = authService.login(request);

        assertThat(response.userId()).isEqualTo(1L);
        assertThat(response.nickname()).isEqualTo("예지");
        assertThat(response.selectedCharacter()).isNull();
        assertThat(user.getLastLoginAt()).isNotNull();
    }

    @Test
    void loginRejectsUnknownNicknameWithUnifiedMessage() {
        LoginRequest request = new LoginRequest("unknown", "1234");
        given(userRepository.findByNickname("unknown")).willReturn(Optional.empty());

        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(BusinessException.class)
                .hasMessage(LOGIN_FAILURE_MESSAGE)
                .extracting("status")
                .isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void loginRejectsWrongPasswordWithUnifiedMessageAndDoesNotUpdateLastLoginAt() {
        LoginRequest request = new LoginRequest("예지", "4321");
        User user = new User("예지", passwordEncoder.encode("1234"));
        ReflectionTestUtils.setField(user, "id", 1L);
        given(userRepository.findByNickname("예지")).willReturn(Optional.of(user));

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
        User user = new User("예지", passwordEncoder.encode("1234"));
        ReflectionTestUtils.setField(user, "id", 1L);
        ReflectionTestUtils.setField(user, "selectedCharacterId", 2L);
        Character character = character(2L);
        given(userRepository.findById(1L)).willReturn(Optional.of(user));
        given(characterRepository.findByIdAndIsActiveTrue(2L)).willReturn(Optional.of(character));

        AuthMeResponse response = authService.me(Optional.of(1L));

        assertThat(response.authenticated()).isTrue();
        assertThat(response.user()).isNotNull();
        assertThat(response.user().userId()).isEqualTo(1L);
        assertThat(response.user().nickname()).isEqualTo("예지");
        assertThat(response.user().selectedCharacter()).isEqualTo(SelectedCharacterResponse.from(
                2L,
                "토끼",
                "/images/characters/rabbit.png"
        ));
    }

    @Test
    void meReturnsAnonymousWhenSessionUserDoesNotExist() {
        given(userRepository.findById(999L)).willReturn(Optional.empty());

        AuthMeResponse response = authService.me(Optional.of(999L));

        assertThat(response.authenticated()).isFalse();
        assertThat(response.user()).isNull();
    }

    private Character character(Long id) {
        Character character = new Character("rabbit", "토끼", "/images/characters/rabbit.png", "호기심 친구", true, 1);
        ReflectionTestUtils.setField(character, "id", id);
        return character;
    }
}
