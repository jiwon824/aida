package com.ssafy.aida.domain.rag.dto;

public record GetUserCardResponse(
        boolean exists,
        RagInputCardDto card
) {
}