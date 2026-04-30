package com.ssafy.aida.domain.pet.dto;

import java.util.List;

public record PetRoundEmbeddingRequest(
        List<LabeledItem> labeledItems
) {
    public record LabeledItem(
            Long displayImageId,
            String label
    ) {
    }
}

