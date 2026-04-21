package com.ssafy.aida.domain.auth.dto;

import com.ssafy.aida.domain.user.entity.User;

public record AuthMeResponse(
        boolean authenticated,
        AuthUserResponse user
) {

    public static AuthMeResponse anonymous() {
        return new AuthMeResponse(false, null);
    }

    public static AuthMeResponse fromAuthenticatedUser(User user) {
        return new AuthMeResponse(true, AuthUserResponse.from(user));
    }
}
