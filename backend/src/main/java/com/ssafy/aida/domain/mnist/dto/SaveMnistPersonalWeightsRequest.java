package com.ssafy.aida.domain.mnist.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record SaveMnistPersonalWeightsRequest(
        @NotBlank
        String baseModelVersion,

        @NotBlank
        String weightsData,

        @NotNull
        @Positive
        Integer sampleCount,

        BigDecimal accuracyAfter
) {
}
