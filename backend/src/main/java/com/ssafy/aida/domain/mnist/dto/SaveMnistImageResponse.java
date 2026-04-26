package com.ssafy.aida.domain.mnist.dto;

import java.time.LocalDateTime;

public record SaveMnistImageResponse(
        Long imageId,
        Integer label,
        String uploadStatus,
        LocalDateTime createdAt
) {
}
