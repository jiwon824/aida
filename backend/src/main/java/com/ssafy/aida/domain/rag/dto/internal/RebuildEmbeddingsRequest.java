package com.ssafy.aida.domain.rag.dto.internal;

public record RebuildEmbeddingsRequest(
        String scenarioCode,
        EmbeddingSourceType sourceType,
        Long userId,
        Boolean force,
        Integer limit
) {
}
