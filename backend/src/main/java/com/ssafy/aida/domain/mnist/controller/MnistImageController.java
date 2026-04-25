package com.ssafy.aida.domain.mnist.controller;

import com.ssafy.aida.domain.mnist.dto.SaveMnistImageResponse;
import com.ssafy.aida.domain.mnist.service.MnistImageService;
import com.ssafy.aida.global.response.GlobalApiResponse;
import com.ssafy.aida.global.security.AuthenticatedUserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/mnist")
public class MnistImageController {

    private static final String SAVE_SUCCESS_MESSAGE = "MNIST 이미지 저장이 완료되었습니다.";

    private final MnistImageService mnistImageService;

    public MnistImageController(MnistImageService mnistImageService) {
        this.mnistImageService = mnistImageService;
    }

    @PostMapping(value = "/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<GlobalApiResponse<SaveMnistImageResponse>> saveImage(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal,
            @RequestPart("image") MultipartFile image,
            @RequestParam("label") Integer label
    ) {
        SaveMnistImageResponse response = mnistImageService.save(principal.userId(), image, label);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(GlobalApiResponse.of(
                        HttpStatus.CREATED.value(),
                        SAVE_SUCCESS_MESSAGE,
                        response
                ));
    }
}
