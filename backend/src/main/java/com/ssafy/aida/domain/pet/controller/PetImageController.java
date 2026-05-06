package com.ssafy.aida.domain.pet.controller;

import com.ssafy.aida.domain.pet.dto.PetRandomImagesResponse;
import com.ssafy.aida.domain.pet.service.PetRandomImageService;
import com.ssafy.aida.global.response.GlobalApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Schema;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pet")
public class PetImageController {

    private static final String RANDOM_IMAGES_SUCCESS_MESSAGE = "Pet split 이미지 목록 조회가 완료되었습니다.";

    private final PetRandomImageService petRandomImageService;

    public PetImageController(PetRandomImageService petRandomImageService) {
        this.petRandomImageService = petRandomImageService;
    }

    @GetMapping("/splits/{split}/images/random")
    @Operation(
            summary = "Pet split별 이미지 목록 조회",
            description = "Pet split 기준 이미지 목록을 조회합니다. 현재 프론트 표시용 조회와 브라우저 기반 학습 입력 조회에 함께 사용합니다."
    )
    public ResponseEntity<GlobalApiResponse<PetRandomImagesResponse>> getRandomImages(
            @Parameter(
                    description = """
                            이미지 조회 split

                            - train_stage1: 1차 편향 학습 이미지
                              - BLACK_CAT 10장
                              - WHITE_DOG 10장

                            - test: 1차/2차 공통 비교 평가 이미지
                              - BLACK_CAT 3장
                              - WHITE_DOG 3장
                              - BLACK_DOG 3장
                              - WHITE_CAT 3장
                              - OTHER_CAT 4장
                              - OTHER_DOG 4장

                            - train_stage2: 2차 추가학습 이미지
                              - WHITE_CAT 5장
                              - OTHER_CAT 5장
                              - BLACK_DOG 5장
                              - OTHER_DOG 5장
                            """,
                    required = true,
                    example = "train_stage1",
                    schema = @Schema(allowableValues = {"train_stage1", "test", "train_stage2"})
            )
            @PathVariable String split,
            @Parameter(description = "세션 시작 API에서 발급된 sessionId 토큰", required = true)
            @RequestParam String sessionId
    ) {
        PetRandomImagesResponse response = petRandomImageService.getRandomImages(split, sessionId);

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                RANDOM_IMAGES_SUCCESS_MESSAGE,
                response
        ));
    }
}
