package com.ssafy.aida.domain.rag.dto;

import jakarta.validation.constraints.NotBlank;

public record SaveUserCardRequest(
        @NotBlank(message = "favoriteColor는 빈 문자열일 수 없습니다.")
        String favoriteColor,

        @NotBlank(message = "favoriteFood는 빈 문자열일 수 없습니다.")
        String favoriteFood,

        @NotBlank(message = "yesterdayFood는 빈 문자열일 수 없습니다.")
        String yesterdayFood
) {
}