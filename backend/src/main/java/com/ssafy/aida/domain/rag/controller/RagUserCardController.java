package com.ssafy.aida.domain.rag.controller;

import com.ssafy.aida.domain.rag.dto.GetUserCardResponse;
import com.ssafy.aida.domain.rag.dto.SaveUserCardRequest;
import com.ssafy.aida.domain.rag.dto.SaveUserCardResponse;
import com.ssafy.aida.domain.rag.service.RagUserCardService;
import com.ssafy.aida.global.response.GlobalApiResponse;
import com.ssafy.aida.global.security.AuthenticatedUserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/rag")
public class RagUserCardController {

    private static final String GET_USER_CARD_SUCCESS_MESSAGE = "사용자 취향 카드 조회가 완료되었습니다.";
    private static final String SAVE_USER_CARD_SUCCESS_MESSAGE = "사용자 취향 카드가 저장되었습니다.";

    private final RagUserCardService ragUserCardService;

    public RagUserCardController(RagUserCardService ragUserCardService) {
        this.ragUserCardService = ragUserCardService;
    }

    @GetMapping("/user-card")
    public ResponseEntity<GlobalApiResponse<GetUserCardResponse>> getUserCard(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        GetUserCardResponse response = ragUserCardService.getUserCard(principal.userId());

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                GET_USER_CARD_SUCCESS_MESSAGE,
                response
        ));
    }

    @PostMapping("/user-card")
    public ResponseEntity<GlobalApiResponse<SaveUserCardResponse>> saveUserCard(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal,
            @Valid @RequestBody SaveUserCardRequest request
    ) {
        SaveUserCardResponse response = ragUserCardService.saveUserCard(principal.userId(), request);

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                SAVE_USER_CARD_SUCCESS_MESSAGE,
                response
        ));
    }
}
