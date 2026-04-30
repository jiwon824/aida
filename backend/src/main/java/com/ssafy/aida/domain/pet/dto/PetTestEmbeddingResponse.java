package com.ssafy.aida.domain.pet.dto;

import java.util.List;

public record PetTestEmbeddingResponse(
        String testSetId,
        List<TestSample> samples,
        int totalCount
) {
    public record TestSample(
            Long imageId,
            String groupTag,
            String label,
            Integer vectorDim,
            List<Double> embedding
    ) {
    }
}

