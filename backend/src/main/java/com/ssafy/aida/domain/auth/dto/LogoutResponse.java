package com.ssafy.aida.domain.auth.dto;

public record LogoutResponse(
        boolean loggedOut
) {

    public static LogoutResponse success() {
        return new LogoutResponse(true);
    }
}
