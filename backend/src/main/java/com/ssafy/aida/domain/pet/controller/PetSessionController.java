package com.ssafy.aida.domain.pet.controller;

import com.ssafy.aida.domain.pet.dto.PetSessionStartRequest;
import com.ssafy.aida.domain.pet.dto.PetSessionStartResponse;
import com.ssafy.aida.domain.pet.service.PetSessionService;
import com.ssafy.aida.global.response.GlobalApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pet/sessions")
public class PetSessionController {

    private static final String START_SUCCESS_MESSAGE = "Pet session started";
    private final PetSessionService petSessionService;

    public PetSessionController(PetSessionService petSessionService) {
        this.petSessionService = petSessionService;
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
}

