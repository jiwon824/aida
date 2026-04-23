package com.ssafy.aida.domain.pet.controller;

import com.ssafy.aida.domain.pet.dto.PetRandomImagesResponse;
import com.ssafy.aida.domain.pet.service.PetRandomImageService;
import com.ssafy.aida.global.response.GlobalApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pet")
public class PetImageController {

    private static final String RANDOM_IMAGES_SUCCESS_MESSAGE = "Pet 랜덤 이미지 목록 조회가 완료되었습니다.";

    private final PetRandomImageService petRandomImageService;

    public PetImageController(PetRandomImageService petRandomImageService) {
        this.petRandomImageService = petRandomImageService;
    }

    @GetMapping("/splits/{split}/images/random")
    public ResponseEntity<GlobalApiResponse<PetRandomImagesResponse>> getRandomImages(
            @PathVariable String split
    ) {
        PetRandomImagesResponse response = petRandomImageService.getRandomImages(split);

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                RANDOM_IMAGES_SUCCESS_MESSAGE,
                response
        ));
    }
}
