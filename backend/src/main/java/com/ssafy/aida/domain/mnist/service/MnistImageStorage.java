package com.ssafy.aida.domain.mnist.service;

import org.springframework.web.multipart.MultipartFile;

public interface MnistImageStorage {

    String upload(Long userId, MultipartFile image);

    void delete(String s3Key);
}
