package com.ssafy.aida.domain.auth.dto;

public record NicknameAvailabilityResponse(
        String nickname,
        boolean available
) {
}
