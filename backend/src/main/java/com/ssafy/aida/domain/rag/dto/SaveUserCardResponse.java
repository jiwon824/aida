package com.ssafy.aida.domain.rag.dto;

public record SaveUserCardResponse(
        String cardId,
        String ownerType,
        String ownerName,
        String title,
        String rawText,
        java.util.List<RagInputCardItem> items
) {
}