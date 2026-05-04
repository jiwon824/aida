package com.ssafy.aida.domain.rag.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record GenerateRagAnswerRequest(
        @NotBlank(message = "question은 빈 문자열일 수 없습니다.")
        String question,

        @NotNull(message = "answerMode는 필수입니다.")
        AnswerMode answerMode
) {
}
