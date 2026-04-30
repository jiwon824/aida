package com.ssafy.aida.domain.pet.controller;

import com.ssafy.aida.domain.pet.dto.PetSessionStartRequest;
import com.ssafy.aida.domain.pet.dto.PetSessionStartResponse;
import com.ssafy.aida.domain.pet.dto.PetRoundEmbeddingRequest;
import com.ssafy.aida.domain.pet.dto.PetRoundEmbeddingResponse;
import com.ssafy.aida.domain.pet.dto.PetTestEmbeddingRequest;
import com.ssafy.aida.domain.pet.dto.PetTestEmbeddingResponse;
import com.ssafy.aida.domain.pet.service.PetRoundEmbeddingService;
import com.ssafy.aida.domain.pet.service.PetSessionService;
import com.ssafy.aida.domain.pet.service.PetTestEmbeddingService;
import com.ssafy.aida.global.response.GlobalApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pet/sessions")
public class PetSessionController {

    private static final String START_SUCCESS_MESSAGE = "Pet session started";
    private static final String ROUND_EMBEDDINGS_SUCCESS_MESSAGE = "Round training embeddings fetched";
    private static final String TEST_EMBEDDINGS_SUCCESS_MESSAGE = "Test embeddings fetched";
    private final PetSessionService petSessionService;
    private final PetRoundEmbeddingService petRoundEmbeddingService;
    private final PetTestEmbeddingService petTestEmbeddingService;

    public PetSessionController(
            PetSessionService petSessionService,
            PetRoundEmbeddingService petRoundEmbeddingService,
            PetTestEmbeddingService petTestEmbeddingService
    ) {
        this.petSessionService = petSessionService;
        this.petRoundEmbeddingService = petRoundEmbeddingService;
        this.petTestEmbeddingService = petTestEmbeddingService;
    }

    @PostMapping("/start")
    @Operation(
            summary = "Pet 세션 시작",
            description = "PET 학습 세션을 생성하고 라운드별 표시 순서 및 고정 테스트셋 식별값을 반환합니다."
    )
    public ResponseEntity<GlobalApiResponse<PetSessionStartResponse>> startSession(
            @RequestBody(required = false) PetSessionStartRequest request
    ) {
        PetSessionStartResponse response = petSessionService.startSession(request);
        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                START_SUCCESS_MESSAGE,
                response
        ));
    }

    @PostMapping("/{sessionId}/rounds/{round}/embeddings")
    @Operation(
            summary = "Pet 라운드 학습 임베딩 조회",
            description = "사용자 라벨링 결과를 기준으로 학습용 임베딩 묶음을 반환합니다."
    )
    public ResponseEntity<GlobalApiResponse<PetRoundEmbeddingResponse>> getRoundEmbeddings(
            @PathVariable String sessionId,
            @PathVariable String round,
            @RequestBody PetRoundEmbeddingRequest request
    ) {
        PetRoundEmbeddingResponse response = petRoundEmbeddingService.getRoundTrainingEmbeddings(
                sessionId,
                round,
                request
        );
        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                ROUND_EMBEDDINGS_SUCCESS_MESSAGE,
                response
        ));
    }

    @PostMapping("/{sessionId}/rounds/{round}/test-embeddings")
    @Operation(
            summary = "Pet 테스트 임베딩 조회",
            description = "세션 고정 테스트셋 기준 임베딩을 반환합니다."
    )
    public ResponseEntity<GlobalApiResponse<PetTestEmbeddingResponse>> getTestEmbeddings(
            @PathVariable String sessionId,
            @PathVariable String round,
            @RequestBody PetTestEmbeddingRequest request
    ) {
        PetTestEmbeddingResponse response = petTestEmbeddingService.getTestEmbeddings(
                sessionId,
                round,
                request
        );
        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                TEST_EMBEDDINGS_SUCCESS_MESSAGE,
                response
        ));
    }
}

