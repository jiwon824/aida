package com.ssafy.aida.domain.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateMyProfileRequest(
        @NotBlank
        @Size(max = 50)
        String nickname,

        Long selectedCharacterId
) {
}
