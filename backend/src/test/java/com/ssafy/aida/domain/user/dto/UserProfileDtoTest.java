package com.ssafy.aida.domain.user.dto;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.ssafy.aida.domain.user.entity.User;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

class UserProfileDtoTest {

    private final ObjectMapper objectMapper = new ObjectMapper()
            .registerModule(new JavaTimeModule());

    @Test
    void selectedCharacterResponseContainsOnlyProfileFields() {
        Set<String> componentNames = Arrays.stream(SelectedCharacterResponse.class.getRecordComponents())
                .map(component -> component.getName())
                .collect(Collectors.toSet());

        assertThat(componentNames).containsExactlyInAnyOrder("characterId", "name", "imageUrl");
    }

    @Test
    void myProfileResponseMapsUserAndSelectedCharacter() {
        User user = userWithTimestamps();
        SelectedCharacterResponse selectedCharacter =
                SelectedCharacterResponse.from(2L, "rabbit", "/images/characters/rabbit.png");

        MyProfileResponse response = MyProfileResponse.from(user, selectedCharacter);

        assertThat(response.userId()).isEqualTo(1L);
        assertThat(response.loginId()).isEqualTo("ssafy01");
        assertThat(response.nickname()).isEqualTo("yeaji");
        assertThat(response.createdAt()).isEqualTo(LocalDateTime.of(2026, 4, 20, 9, 0));
        assertThat(response.selectedCharacter()).isSameAs(selectedCharacter);
    }

    @Test
    void myProfileResponseUsesNullSelectedCharacterWhenAbsent() {
        User user = userWithTimestamps();

        MyProfileResponse response = MyProfileResponse.from(user);

        assertThat(response.selectedCharacter()).isNull();
    }

    @Test
    void updateMyProfileResponseMapsChangedNicknameAndSelectedCharacter() {
        User user = new User("ssafy01", "yeaji-updated", "encoded-password");
        ReflectionTestUtils.setField(user, "id", 1L);
        SelectedCharacterResponse selectedCharacter =
                SelectedCharacterResponse.from(3L, "bear", "/images/characters/bear.png");

        UpdateMyProfileResponse response = UpdateMyProfileResponse.from(user, selectedCharacter);

        assertThat(response.userId()).isEqualTo(1L);
        assertThat(response.nickname()).isEqualTo("yeaji-updated");
        assertThat(response.selectedCharacter()).isSameAs(selectedCharacter);
    }

    @Test
    void updateMyProfileResponseUsesNullSelectedCharacterWhenCleared() {
        User user = new User("ssafy01", "yeaji-updated", "encoded-password");
        ReflectionTestUtils.setField(user, "id", 1L);

        UpdateMyProfileResponse response = UpdateMyProfileResponse.from(user);

        assertThat(response.selectedCharacter()).isNull();
    }

    @Test
    void profileResponsesDoNotExposePasswordFieldsWhenSerialized() throws Exception {
        User user = userWithTimestamps();
        MyProfileResponse response = MyProfileResponse.from(user);

        JsonNode json = objectMapper.readTree(objectMapper.writeValueAsString(response));

        assertThat(json.has("password")).isFalse();
        assertThat(json.has("passwordHash")).isFalse();
    }

    private User userWithTimestamps() {
        User user = new User("ssafy01", "yeaji", "encoded-password");
        ReflectionTestUtils.setField(user, "id", 1L);
        ReflectionTestUtils.setField(user, "createdAt", LocalDateTime.of(2026, 4, 20, 9, 0));
        return user;
    }
}
