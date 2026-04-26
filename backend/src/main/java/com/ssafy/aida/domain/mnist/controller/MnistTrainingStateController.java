package com.ssafy.aida.domain.mnist.controller;

import com.ssafy.aida.domain.mnist.dto.DeleteMnistTrainingStateResponse;
import com.ssafy.aida.domain.mnist.dto.GetMnistTrainingStateResponse;
import com.ssafy.aida.domain.mnist.service.MnistTrainingStateService;
import com.ssafy.aida.global.response.GlobalApiResponse;
import com.ssafy.aida.global.security.AuthenticatedUserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/mnist")
public class MnistTrainingStateController {

    private static final String GET_SUCCESS_MESSAGE = "MNIST 학습 상태 조회가 완료되었습니다.";
    private static final String RESET_SUCCESS_MESSAGE = "MNIST 학습 상태가 초기화되었습니다.";

    private final MnistTrainingStateService mnistTrainingStateService;

    public MnistTrainingStateController(MnistTrainingStateService mnistTrainingStateService) {
        this.mnistTrainingStateService = mnistTrainingStateService;
    }

    @GetMapping("/training-state")
    public ResponseEntity<GlobalApiResponse<GetMnistTrainingStateResponse>> getTrainingState(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        GetMnistTrainingStateResponse response = mnistTrainingStateService.getTrainingState(principal.userId());

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                GET_SUCCESS_MESSAGE,
                response
        ));
    }

    @DeleteMapping("/training-state")
    public ResponseEntity<GlobalApiResponse<DeleteMnistTrainingStateResponse>> resetTrainingState(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        DeleteMnistTrainingStateResponse response = mnistTrainingStateService.resetTrainingState(principal.userId());

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                RESET_SUCCESS_MESSAGE,
                response
        ));
    }
}
