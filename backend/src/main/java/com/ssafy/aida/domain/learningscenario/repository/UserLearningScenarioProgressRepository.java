package com.ssafy.aida.domain.learningscenario.repository;

import com.ssafy.aida.domain.learningscenario.entity.LearningScenarioCode;
import com.ssafy.aida.domain.learningscenario.entity.UserLearningScenarioProgress;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserLearningScenarioProgressRepository extends JpaRepository<UserLearningScenarioProgress, Long> {

    List<UserLearningScenarioProgress> findAllByUserId(Long userId);

    Optional<UserLearningScenarioProgress> findByUserIdAndScenarioCode(Long userId, LearningScenarioCode scenarioCode);
}
