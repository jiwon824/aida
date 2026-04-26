package com.ssafy.aida.domain.mnist.dto;

public record DeleteMnistImageResponse(
        Long imageId,
        boolean deleted
) {
}
