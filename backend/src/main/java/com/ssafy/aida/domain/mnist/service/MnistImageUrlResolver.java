package com.ssafy.aida.domain.mnist.service;

import com.ssafy.aida.domain.mnist.entity.MnistUserImage;

public interface MnistImageUrlResolver {

    String resolve(MnistUserImage image);
}
