package com.ssafy.aida.domain.pet.dto;

import java.util.List;

public record PetRoundEmbeddingResponse(
        String round,
        List<TrainSample> trainSamples,
        Stats stats
) {
    public record TrainSample(
            Long sourceImageId,
            Long displayImageId,
            String pairKey,
            String label,
            String augmentType,
            Integer vectorDim,
            List<Double> embedding
    ) {
    }

    public record Stats(
            int rawImageCount,
            int finalSampleCount,
            boolean round2DuplicationApplied,
            Integer round1ContributionCount,
            Integer round2ContributionCount
    ) {
    }
}
