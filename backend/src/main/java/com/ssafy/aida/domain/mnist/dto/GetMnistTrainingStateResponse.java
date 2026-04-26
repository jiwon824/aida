package com.ssafy.aida.domain.mnist.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record GetMnistTrainingStateResponse(
        boolean trained,
        long imageCount,
        BigDecimal bestAccuracy,
        LocalDateTime lastTrainedAt
) {

    public static GetMnistTrainingStateResponse trained(
            long imageCount,
            BigDecimal bestAccuracy,
            LocalDateTime lastTrainedAt
    ) {
        return new GetMnistTrainingStateResponse(true, imageCount, bestAccuracy, lastTrainedAt);
    }

    public static GetMnistTrainingStateResponse untrained(long imageCount) {
        return new GetMnistTrainingStateResponse(false, imageCount, null, null);
    }
}
