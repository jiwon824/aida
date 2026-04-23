package com.ssafy.aida.domain.mnist.dto;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

public record SaveMnistPersonalWeightsRequest(
        @NotBlank
        String weightsJson,

        BigDecimal bestAccuracy
) {
}
