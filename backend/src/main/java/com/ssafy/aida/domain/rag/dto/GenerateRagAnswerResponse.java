package com.ssafy.aida.domain.rag.dto;

import java.util.List;

public record GenerateRagAnswerResponse(
        AnswerMode answerMode,
        String answer,
        List<RagInputCardDto> candidateCards,
        RagInputCardDto selectedCard,
        List<RagRetrievedSource> retrievedSources,
        boolean usedUserCard,
        List<String> selectableTexts
) {
}
