package com.ssafy.aida.domain.mnist.controller;

import com.ssafy.aida.domain.mnist.dto.GetMnistPersonalWeightsResponse;
import com.ssafy.aida.domain.mnist.dto.SaveMnistPersonalWeightsRequest;
import com.ssafy.aida.domain.mnist.dto.SaveMnistPersonalWeightsResponse;
import com.ssafy.aida.domain.mnist.entity.MnistPersonalWeights;
import com.ssafy.aida.domain.mnist.service.MnistPersonalWeightsService;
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
@RequestMapping("/api/mnist")
public class MnistPersonalWeightsController {

    private static final String GET_SUCCESS_MESSAGE = "개인 MNIST 가중치 조회가 완료되었습니다.";
    private static final String SAVE_SUCCESS_MESSAGE = "개인 MNIST 가중치 저장이 완료되었습니다.";

    private final MnistPersonalWeightsService mnistPersonalWeightsService;

    public MnistPersonalWeightsController(MnistPersonalWeightsService mnistPersonalWeightsService) {
        this.mnistPersonalWeightsService = mnistPersonalWeightsService;
    }

    @GetMapping("/personal-weights")
    public ResponseEntity<GlobalApiResponse<GetMnistPersonalWeightsResponse>> getPersonalWeights(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        GetMnistPersonalWeightsResponse response = mnistPersonalWeightsService.getPersonalWeights(principal.userId());

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                GET_SUCCESS_MESSAGE,
                response
        ));
    }

    @PostMapping("/personal-weights")
    public ResponseEntity<GlobalApiResponse<SaveMnistPersonalWeightsResponse>> savePersonalWeights(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal,
            @Valid @RequestBody SaveMnistPersonalWeightsRequest request
    ) {
        MnistPersonalWeights saved = mnistPersonalWeightsService.saveOrUpdate(
                principal.userId(),
                request.weightsJson(),
                request.bestAccuracy()
        );

        SaveMnistPersonalWeightsResponse response = new SaveMnistPersonalWeightsResponse(saved.getId());

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                SAVE_SUCCESS_MESSAGE,
                response
        ));
    }
}
