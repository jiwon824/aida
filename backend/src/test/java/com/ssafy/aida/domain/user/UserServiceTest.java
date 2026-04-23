package com.ssafy.aida.domain.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;

import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.character.repository.CharacterRepository;
import com.ssafy.aida.domain.user.dto.MyProfileResponse;
import com.ssafy.aida.domain.user.entity.User;
import com.ssafy.aida.domain.user.repository.UserRepository;
import com.ssafy.aida.domain.user.service.UserService;
import com.ssafy.aida.global.exception.BusinessException;
import com.ssafy.aida.global.exception.ErrorCode;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private CharacterRepository characterRepository;

    private UserService userService;

    @BeforeEach
    void setUp() {
        userService = new UserService(userRepository, characterRepository);
    }

    @Test
    void getMyProfileReturnsNullSelectedCharacterWhenUserHasNoSelectedCharacter() {
        User user = user(1L, null);
        given(userRepository.findById(1L)).willReturn(Optional.of(user));

        MyProfileResponse response = userService.getMyProfile(1L);

        assertThat(response.userId()).isEqualTo(1L);
        assertThat(response.loginId()).isEqualTo("ssafy01");
        assertThat(response.nickname()).isEqualTo("yeaji");
        assertThat(response.selectedCharacter()).isNull();
        assertThat(response.createdAt()).isEqualTo(LocalDateTime.of(2026, 4, 23, 9, 0));
    }

    @Test
    void getMyProfileReturnsSelectedCharacterWhenUserHasActiveSelectedCharacter() {
        User user = user(1L, 2L);
        Character character = character(2L, "rabbit", "/images/characters/rabbit.png", true);
        given(userRepository.findById(1L)).willReturn(Optional.of(user));
        given(characterRepository.findByIdAndIsActiveTrue(2L)).willReturn(Optional.of(character));

        MyProfileResponse response = userService.getMyProfile(1L);

        assertThat(response.selectedCharacter()).isNotNull();
        assertThat(response.selectedCharacter().characterId()).isEqualTo(2L);
        assertThat(response.selectedCharacter().name()).isEqualTo("rabbit");
        assertThat(response.selectedCharacter().imageUrl()).isEqualTo("/images/characters/rabbit.png");
    }

    @Test
    void getMyProfileThrowsNotFoundWhenUserDoesNotExist() {
        given(userRepository.findById(999L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getMyProfile(999L))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void getMyProfileThrowsNotFoundWhenSelectedCharacterDoesNotExist() {
        User user = user(1L, 404L);
        given(userRepository.findById(1L)).willReturn(Optional.of(user));
        given(characterRepository.findByIdAndIsActiveTrue(404L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getMyProfile(1L))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void getMyProfileThrowsNotFoundWhenSelectedCharacterIsInactive() {
        User user = user(1L, 3L);
        given(userRepository.findById(1L)).willReturn(Optional.of(user));
        given(characterRepository.findByIdAndIsActiveTrue(3L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getMyProfile(1L))
                .isInstanceOf(BusinessException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void validateProfileNicknameForUpdateThrowsConflictWhenNicknameBelongsToAnotherUser() {
        given(userRepository.existsByNicknameAndIdNot("duplicate", 1L)).willReturn(true);

        assertThatThrownBy(() -> userService.validateProfileNicknameForUpdate(1L, "duplicate"))
                .isInstanceOf(BusinessException.class)
                .hasMessage(ErrorCode.DUPLICATE_RESOURCE.getMessage())
                .extracting("status")
                .isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void validateProfileNicknameForUpdateAllowsCurrentUserNickname() {
        given(userRepository.existsByNicknameAndIdNot("yeaji", 1L)).willReturn(false);

        userService.validateProfileNicknameForUpdate(1L, "yeaji");
    }

    @Test
    void validateProfileNicknameForUpdateAllowsNewNickname() {
        given(userRepository.existsByNicknameAndIdNot("new-nickname", 1L)).willReturn(false);

        userService.validateProfileNicknameForUpdate(1L, "new-nickname");
    }

    private User user(Long id, Long selectedCharacterId) {
        User user = new User("ssafy01", "yeaji", "encoded-password");
        ReflectionTestUtils.setField(user, "id", id);
        ReflectionTestUtils.setField(user, "selectedCharacterId", selectedCharacterId);
        ReflectionTestUtils.setField(user, "createdAt", LocalDateTime.of(2026, 4, 23, 9, 0));
        return user;
    }

    private Character character(Long id, String name, String imageUrl, boolean isActive) {
        Character character = new Character(name, name, imageUrl, "default character", isActive, 1);
        ReflectionTestUtils.setField(character, "id", id);
        return character;
    }
}
