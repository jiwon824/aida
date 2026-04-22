package com.ssafy.aida.domain.auth.dto;

import com.ssafy.aida.domain.user.entity.User;

public record AuthUserResponse(
        Long userId,
        String loginId,
        String nickname
) {

    public static AuthUserResponse from(User user) {
        return new AuthUserResponse(user.getId(), user.getLoginId(), user.getNickname());
    }
}
