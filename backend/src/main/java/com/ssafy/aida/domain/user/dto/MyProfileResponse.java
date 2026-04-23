package com.ssafy.aida.domain.user.dto;

import com.ssafy.aida.domain.user.entity.User;
import java.time.LocalDateTime;

public record MyProfileResponse(
        Long userId,
        String loginId,
        String nickname,
        SelectedCharacterResponse selectedCharacter,
        LocalDateTime createdAt
) {

    public static MyProfileResponse from(User user) {
        return from(user, null);
    }

    public static MyProfileResponse from(User user, SelectedCharacterResponse selectedCharacter) {
        return new MyProfileResponse(
                user.getId(),
                user.getLoginId(),
                user.getNickname(),
                selectedCharacter,
                user.getCreatedAt()
        );
    }
}
