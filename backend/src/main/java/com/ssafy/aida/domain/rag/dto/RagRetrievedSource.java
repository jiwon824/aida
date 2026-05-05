package com.ssafy.aida.domain.rag.dto;

public record RagRetrievedSource(
        String cardId,
        String key,
        String label,
        String value
) {
}
