package com.ssafy.aida.domain.mnist.dto;

import java.util.List;

public record GetMnistImageListResponse(
        List<GetMnistImageListItemResponse> items,
        int page,
        int size,
        boolean hasNext
) {
}
