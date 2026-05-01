package com.ssafy.aida.domain.rag.dto.internal;

import java.util.List;

public record FastApiRagAnswerResponse(
        String answer,
        List<String> candidateCardIds,
        String selectedCardId,
        boolean usedUserCard,
        String model
) {
}
