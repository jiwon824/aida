package com.ssafy.aida.domain.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SignupRequest(
        @NotBlank
        @Size(min = 2, max = 10)
        String nickname,

        @NotBlank
        @Pattern(regexp = "^[0-9]{4}$")
        String password,

        @NotBlank
        @Pattern(regexp = "^[0-9]{4}$")
        String passwordConfirm,

        @NotNull
        Long selectedCharacterId
) {
}
