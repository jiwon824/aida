package com.ssafy.aida.domain.learningscenario.dto;

import java.time.LocalDateTime;

public record SaveLearningScenarioCompletionResponse(
        String scenarioCode,
        boolean completed,
        LocalDateTime completedAt
) {
}
