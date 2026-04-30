package com.ssafy.aida.domain.learningscenario.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;

import com.ssafy.aida.domain.learningscenario.dto.GetLearningScenarioProgressResponse;
import com.ssafy.aida.domain.learningscenario.dto.SaveLearningScenarioCompletionResponse;
import com.ssafy.aida.domain.learningscenario.entity.LearningScenarioCode;
import com.ssafy.aida.domain.learningscenario.entity.UserLearningScenarioProgress;
import com.ssafy.aida.domain.learningscenario.repository.UserLearningScenarioProgressRepository;
import com.ssafy.aida.global.exception.BusinessException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

class LearningScenarioServiceTest {

    private final UserLearningScenarioProgressRepository repository =
            Mockito.mock(UserLearningScenarioProgressRepository.class);

    private final LearningScenarioService learningScenarioService = new LearningScenarioService(repository);

    @Test
    void getProgressReturnsOrderedScenarioSummary() {
        UserLearningScenarioProgress mnist = new UserLearningScenarioProgress(1L, LearningScenarioCode.MNIST);
        mnist.markCompleted(LocalDateTime.of(2026, 4, 30, 9, 0, 0));

        given(repository.findAllByUserId(1L)).willReturn(List.of(mnist));

        GetLearningScenarioProgressResponse response = learningScenarioService.getProgress(1L);

        assertThat(response.totalCount()).isEqualTo(3);
        assertThat(response.completedCount()).isEqualTo(1);
        assertThat(response.nextScenarioCode()).isEqualTo("PET");
        assertThat(response.scenarios())
                .extracting(item -> item.scenarioCode() + ":" + item.completed())
                .containsExactly("PET:false", "MNIST:true", "RAG:false");
    }

    @Test
    void completeCreatesScenarioProgressWhenMissing() {
        given(repository.findByUserIdAndScenarioCode(1L, LearningScenarioCode.RAG)).willReturn(Optional.empty());
        given(repository.save(any(UserLearningScenarioProgress.class)))
                .willAnswer(invocation -> invocation.getArgument(0));

        SaveLearningScenarioCompletionResponse response = learningScenarioService.complete(1L, "RAG");

        assertThat(response.scenarioCode()).isEqualTo("RAG");
        assertThat(response.completed()).isTrue();
        assertThat(response.completedAt()).isNotNull();
        verify(repository).save(any(UserLearningScenarioProgress.class));
    }

    @Test
    void completeThrowsBadRequestForUnknownScenarioCode() {
        assertThatThrownBy(() -> learningScenarioService.complete(1L, "UNKNOWN"))
                .isInstanceOf(BusinessException.class)
                .hasMessage("유효하지 않은 시나리오 코드입니다.");
    }
}
