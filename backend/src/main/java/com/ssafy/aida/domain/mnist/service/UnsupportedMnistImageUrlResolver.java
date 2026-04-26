package com.ssafy.aida.domain.mnist.service;

import com.ssafy.aida.domain.mnist.entity.MnistUserImage;

public class UnsupportedMnistImageUrlResolver implements MnistImageUrlResolver {

    private static final String DISABLED_MESSAGE = "이미지 URL 생성 기능이 비활성화되어 있습니다.";

    @Override
    public String resolve(MnistUserImage image) {
        throw new IllegalStateException(DISABLED_MESSAGE);
    }
}
