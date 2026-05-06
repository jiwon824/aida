package com.ssafy.aida.domain.learningscenario.controller;

import com.ssafy.aida.domain.learningscenario.dto.GetLearningScenarioProgressResponse;
import com.ssafy.aida.domain.learningscenario.dto.SaveLearningScenarioCompletionResponse;
import com.ssafy.aida.domain.learningscenario.service.LearningScenarioService;
import com.ssafy.aida.global.response.GlobalApiResponse;
import com.ssafy.aida.global.security.AuthenticatedUserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/learning-scenarios")
public class LearningScenarioController {

    private static final String GET_PROGRESS_SUCCESS_MESSAGE = "학습 시나리오 진행 상태 조회가 완료되었습니다.";
    private static final String COMPLETE_SUCCESS_MESSAGE = "학습 시나리오 완료 저장이 완료되었습니다.";

    private final LearningScenarioService learningScenarioService;

    public LearningScenarioController(LearningScenarioService learningScenarioService) {
        this.learningScenarioService = learningScenarioService;
    }

    @GetMapping("/progress")
    public ResponseEntity<GlobalApiResponse<GetLearningScenarioProgressResponse>> getProgress(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        GetLearningScenarioProgressResponse response = learningScenarioService.getProgress(principal.userId());

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                GET_PROGRESS_SUCCESS_MESSAGE,
                response
        ));
    }

    @PostMapping("/{scenarioCode}/complete")
    public ResponseEntity<GlobalApiResponse<SaveLearningScenarioCompletionResponse>> complete(
            @AuthenticationPrincipal AuthenticatedUserPrincipal principal,
            @PathVariable String scenarioCode
    ) {
        SaveLearningScenarioCompletionResponse response =
                learningScenarioService.complete(principal.userId(), scenarioCode);

        return ResponseEntity.ok(GlobalApiResponse.of(
                HttpStatus.OK.value(),
                COMPLETE_SUCCESS_MESSAGE,
                response
        ));
    }
}
