package com.ssafy.aida.global.security;

public record CsrfTokenResponse(
        String headerName,
        String token
) {
}
