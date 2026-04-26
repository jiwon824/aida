package com.ssafy.aida.domain.mnist.service;

import org.springframework.web.multipart.MultipartFile;

public class UnsupportedMnistImageStorage implements MnistImageStorage {

    private static final String DISABLED_MESSAGE = "이미지 업로드 기능이 비활성화되어 있습니다.";

    @Override
    public String upload(Long userId, MultipartFile image) {
        throw new IllegalStateException(DISABLED_MESSAGE);
    }

    @Override
    public void delete(String s3Key) {
        throw new IllegalStateException(DISABLED_MESSAGE);
    }
}
