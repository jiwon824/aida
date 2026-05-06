package com.ssafy.aida.domain.rag.dto;

import jakarta.validation.constraints.NotBlank;

public record SaveUserCardRequest(
        @NotBlank(message = "favoriteColor must not be blank.")
        String favoriteColor,

        @NotBlank(message = "favoriteFood must not be blank.")
        String favoriteFood,

        String yesterdayFood
) {
}
