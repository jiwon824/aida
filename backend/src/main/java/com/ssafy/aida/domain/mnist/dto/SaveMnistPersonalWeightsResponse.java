package com.ssafy.aida.domain.mnist.dto;

public record SaveMnistPersonalWeightsResponse(
        Long personalWeightsId,
        String baseModelVersion
) {
}
