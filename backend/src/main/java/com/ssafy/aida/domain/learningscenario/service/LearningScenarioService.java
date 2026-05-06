package com.ssafy.aida.domain.learningscenario.service;

import com.ssafy.aida.domain.learningscenario.dto.GetLearningScenarioProgressResponse;
import com.ssafy.aida.domain.learningscenario.dto.LearningScenarioProgressItemResponse;
import com.ssafy.aida.domain.learningscenario.dto.SaveLearningScenarioCompletionResponse;
import com.ssafy.aida.domain.learningscenario.entity.LearningScenarioCode;
import com.ssafy.aida.domain.learningscenario.entity.UserLearningScenarioProgress;
import com.ssafy.aida.domain.learningscenario.repository.UserLearningScenarioProgressRepository;
import java.time.LocalDateTime;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LearningScenarioService {

    private final UserLearningScenarioProgressRepository userLearningScenarioProgressRepository;

    public LearningScenarioService(UserLearningScenarioProgressRepository userLearningScenarioProgressRepository) {
        this.userLearningScenarioProgressRepository = userLearningScenarioProgressRepository;
    }

    @Transactional(readOnly = true)
    public GetLearningScenarioProgressResponse getProgress(Long userId) {
        Map<LearningScenarioCode, UserLearningScenarioProgress> progressMap = toProgressMap(
                userLearningScenarioProgressRepository.findAllByUserId(userId)
        );

        List<LearningScenarioProgressItemResponse> scenarios = LearningScenarioCode.ORDERED_VALUES.stream()
                .map(code -> toItemResponse(code, progressMap.get(code)))
                .toList();

        int completedCount = (int) scenarios.stream()
                .filter(LearningScenarioProgressItemResponse::completed)
                .count();

        String nextScenarioCode = scenarios.stream()
                .filter(item -> !item.completed())
                .map(LearningScenarioProgressItemResponse::scenarioCode)
                .findFirst()
                .orElse(null);

        return new GetLearningScenarioProgressResponse(
                LearningScenarioCode.ORDERED_VALUES.size(),
                completedCount,
                nextScenarioCode,
                scenarios
        );
    }

    @Transactional
    public SaveLearningScenarioCompletionResponse complete(Long userId, String scenarioCodeValue) {
        LearningScenarioCode scenarioCode = LearningScenarioCode.from(scenarioCodeValue);
        UserLearningScenarioProgress progress = userLearningScenarioProgressRepository
                .findByUserIdAndScenarioCode(userId, scenarioCode)
                .orElseGet(() -> new UserLearningScenarioProgress(userId, scenarioCode));

        progress.markCompleted(LocalDateTime.now());

        UserLearningScenarioProgress saved = userLearningScenarioProgressRepository.save(progress);
        return new SaveLearningScenarioCompletionResponse(
                saved.getScenarioCode().name(),
                saved.isCompleted(),
                saved.getCompletedAt()
        );
    }

    private Map<LearningScenarioCode, UserLearningScenarioProgress> toProgressMap(
            List<UserLearningScenarioProgress> progressList
    ) {
        Map<LearningScenarioCode, UserLearningScenarioProgress> progressMap =
                new EnumMap<>(LearningScenarioCode.class);
        for (UserLearningScenarioProgress progress : progressList) {
            progressMap.put(progress.getScenarioCode(), progress);
        }
        return progressMap;
    }

    private LearningScenarioProgressItemResponse toItemResponse(
            LearningScenarioCode code,
            UserLearningScenarioProgress progress
    ) {
        if (progress == null) {
            return new LearningScenarioProgressItemResponse(code.name(), false, null);
        }
        return new LearningScenarioProgressItemResponse(
                code.name(),
                progress.isCompleted(),
                progress.getCompletedAt()
        );
    }
}
