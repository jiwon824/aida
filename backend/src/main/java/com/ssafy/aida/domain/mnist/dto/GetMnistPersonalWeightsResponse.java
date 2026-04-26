package com.ssafy.aida.domain.mnist.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record GetMnistPersonalWeightsResponse(
        boolean exists,
        String weightsJson,
        BigDecimal bestAccuracy,
        LocalDateTime updatedAt
) {
    public static GetMnistPersonalWeightsResponse of(
            String weightsJson,
            BigDecimal bestAccuracy,
            LocalDateTime updatedAt
    ) {
        return new GetMnistPersonalWeightsResponse(true, weightsJson, bestAccuracy, updatedAt);
    }

    public static GetMnistPersonalWeightsResponse empty() {
        return new GetMnistPersonalWeightsResponse(false, null, null, null);
    }
}
