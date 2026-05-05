package com.ssafy.aida.domain.rag.dto;

import java.util.List;

public record RagInputCardDto(
        String cardId,
        String cardType,
        String ownerType,
        String ownerName,
        String title,
        String rawText,
        List<RagInputCardItem> items
) {
}
