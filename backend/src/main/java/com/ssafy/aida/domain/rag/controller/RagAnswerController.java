package com.ssafy.aida.domain.rag.controller;

import com.ssafy.aida.domain.rag.dto.GenerateRagAnswerRequest;
import com.ssafy.aida.domain.rag.dto.GenerateRagAnswerResponse;
import com.ssafy.aida.domain.rag.service.RagAnswerService;
import com.ssafy.aida.global.response.GlobalApiResponse;
import com.ssafy.aida.global.security.AuthenticatedUserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/rag")
public class RagAnswerController {

    private static final String SUCCESS_MESSAGE = "RAG 답변 생성이 완료되었습니다.";

    private final RagAnswerService ragAnswerService;

    public RagAnswerController(RagAnswerService ragAnswerService) {
        this.ragAnswerService = ragAnswerService;
    }

    @PostMapping("/answer")
    public ResponseEntity<GlobalApiResponse<GenerateRagAnswerResponse>> generateAnswer(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal,
            @Valid @RequestBody GenerateRagAnswerRequest request
    ) {
        GenerateRagAnswerResponse response = ragAnswerService.generateAnswer(principal.userId(), request);

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                SUCCESS_MESSAGE,
                response
        ));
    }
}
