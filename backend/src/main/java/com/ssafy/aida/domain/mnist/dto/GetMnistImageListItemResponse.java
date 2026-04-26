package com.ssafy.aida.domain.mnist.dto;

import java.time.LocalDateTime;

public record GetMnistImageListItemResponse(
        Long id,
        Integer label,
        Integer imageWidth,
        Integer imageHeight,
        Long fileSizeBytes,
        String contentType,
        String imageUrl,
        LocalDateTime createdAt
) {
}
