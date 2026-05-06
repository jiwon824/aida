package com.ssafy.aida.domain.rag.dto.internal;

public record RebuildEmbeddingsResponse(
        int processedCount,
        int createdOrUpdatedCount,
        int skippedCount,
        int failedCount,
        String embeddingModel
) {
}
