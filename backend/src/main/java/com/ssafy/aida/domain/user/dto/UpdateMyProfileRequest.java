package com.ssafy.aida.domain.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateMyProfileRequest(
        @NotBlank
        @Size(min = 2, max = 20)
        String nickname,

        Long selectedCharacterId
) {
}
