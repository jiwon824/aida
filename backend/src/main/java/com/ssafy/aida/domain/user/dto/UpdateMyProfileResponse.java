package com.ssafy.aida.domain.user.dto;

import com.ssafy.aida.domain.user.entity.User;

public record UpdateMyProfileResponse(
        Long userId,
        String nickname,
        SelectedCharacterResponse selectedCharacter
) {

    public static UpdateMyProfileResponse from(User user) {
        return from(user, null);
    }

    public static UpdateMyProfileResponse from(User user, SelectedCharacterResponse selectedCharacter) {
        return new UpdateMyProfileResponse(
                user.getId(),
                user.getNickname(),
                selectedCharacter
        );
    }
}
