package com.ssafy.aida.domain.learningscenario.dto;

import java.util.List;

public record GetLearningScenarioProgressResponse(
        int totalCount,
        int completedCount,
        String nextScenarioCode,
        List<LearningScenarioProgressItemResponse> scenarios
) {
}
