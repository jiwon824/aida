package com.ssafy.aida.domain.rag.dto.internal;

import com.ssafy.aida.domain.rag.dto.AnswerMode;

public record FastApiRagAnswerRequest(
        String question,
        String scenarioCode,
        String targetFieldKey,
        String targetFieldLabel,
        AnswerMode answerMode,
        Long userId,
        Integer topK
) {
}
