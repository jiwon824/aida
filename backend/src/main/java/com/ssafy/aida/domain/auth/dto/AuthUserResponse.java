package com.ssafy.aida.domain.auth.dto;

import com.ssafy.aida.domain.character.entity.Character;
import com.ssafy.aida.domain.user.dto.SelectedCharacterResponse;
import com.ssafy.aida.domain.user.entity.User;

public record AuthUserResponse(
        Long userId,
        String nickname,
        SelectedCharacterResponse selectedCharacter
) {

    public static AuthUserResponse from(User user) {
        return new AuthUserResponse(user.getId(), user.getNickname(), null);
    }

    public static AuthUserResponse from(User user, Character selectedCharacter) {
        return new AuthUserResponse(
                user.getId(),
                user.getNickname(),
                SelectedCharacterResponse.from(
                        selectedCharacter.getId(),
                        selectedCharacter.getName(),
                        selectedCharacter.getImageUrl()
                )
        );
    }
}
