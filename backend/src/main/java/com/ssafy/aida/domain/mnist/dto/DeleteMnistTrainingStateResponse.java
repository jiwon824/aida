package com.ssafy.aida.domain.mnist.dto;

public record DeleteMnistTrainingStateResponse(
        long deletedImageCount,
        boolean deletedWeight
) {
}
