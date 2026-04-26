package com.ssafy.aida.domain.mnist.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.ssafy.aida.domain.mnist.dto.GetMnistPersonalWeightsResponse;
import com.ssafy.aida.domain.mnist.entity.MnistPersonalWeights;
import com.ssafy.aida.domain.mnist.repository.MnistPersonalWeightsRepository;
import com.ssafy.aida.domain.mnist.validation.MnistWeightsPayloadValidator;
import com.ssafy.aida.domain.user.entity.User;
import com.ssafy.aida.domain.user.repository.UserRepository;
import com.ssafy.aida.global.exception.BusinessException;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;

@DataJpaTest
@Import({MnistPersonalWeightsService.class, MnistWeightsPayloadValidator.class})
class MnistPersonalWeightsServiceTest {

    @Autowired
    private MnistPersonalWeightsService mnistPersonalWeightsService;

    @Autowired
    private MnistPersonalWeightsRepository mnistPersonalWeightsRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EntityManager entityManager;

    @Test
    void saveOrUpdateInsertsWhenRowDoesNotExist() {
        User user = userRepository.saveAndFlush(new User("mnist-upsert-user-01", "mnist-upsert-nick-01", "encoded"));

        MnistPersonalWeights saved = mnistPersonalWeightsService.saveOrUpdate(
                user.getId(),
                "{\"dense_2\":{\"weights\":[0.1,0.2],\"biases\":[0.3]}}",
                BigDecimal.valueOf(0.91)
        );

        assertThat(saved.getId()).isNotNull();
        assertThat(saved.getUserId()).isEqualTo(user.getId());
        assertThat(saved.getWeightsJson()).isEqualTo("{\"dense_2\":{\"weights\":[0.1,0.2],\"biases\":[0.3]}}");
        assertThat(saved.getBestAccuracy()).isEqualTo(BigDecimal.valueOf(0.91));
        assertThat(mnistPersonalWeightsRepository.countByUserId(user.getId())).isEqualTo(1);
    }

    @Test
    void saveOrUpdateUpdatesExistingRowAndKeepsSingleRowPerUser() {
        User user = userRepository.saveAndFlush(new User("mnist-upsert-user-02", "mnist-upsert-nick-02", "encoded"));

        MnistPersonalWeights firstSaved = mnistPersonalWeightsService.saveOrUpdate(
                user.getId(),
                "{\"dense_2\":{\"weights\":[0.1],\"biases\":[0.2]}}",
                BigDecimal.valueOf(0.81)
        );

        MnistPersonalWeights updated = mnistPersonalWeightsService.saveOrUpdate(
                user.getId(),
                "{\"dense_2\":{\"weights\":[0.9],\"biases\":[0.8]}}",
                BigDecimal.valueOf(0.73)
        );

        MnistPersonalWeights found = mnistPersonalWeightsRepository.findByUserId(user.getId()).orElseThrow();

        assertThat(updated.getId()).isEqualTo(firstSaved.getId());
        assertThat(found.getId()).isEqualTo(firstSaved.getId());
        assertThat(found.getWeightsJson()).isEqualTo("{\"dense_2\":{\"weights\":[0.9],\"biases\":[0.8]}}");
        assertThat(found.getBestAccuracy()).isEqualTo(BigDecimal.valueOf(0.73));
        assertThat(mnistPersonalWeightsRepository.countByUserId(user.getId())).isEqualTo(1);
    }

    @Test
    void saveOrUpdateKeepsRowsSeparatedForDifferentUsers() {
        User firstUser = userRepository.saveAndFlush(new User("mnist-upsert-user-03", "mnist-upsert-nick-03", "encoded"));
        User secondUser = userRepository.saveAndFlush(new User("mnist-upsert-user-04", "mnist-upsert-nick-04", "encoded"));

        MnistPersonalWeights firstSaved = mnistPersonalWeightsService.saveOrUpdate(
                firstUser.getId(),
                "{\"dense_2\":{\"weights\":[0.1],\"biases\":[0.2]}}",
                BigDecimal.valueOf(0.61)
        );
        MnistPersonalWeights secondSaved = mnistPersonalWeightsService.saveOrUpdate(
                secondUser.getId(),
                "{\"dense_2\":{\"weights\":[0.7],\"biases\":[0.8]}}",
                BigDecimal.valueOf(0.88)
        );

        assertThat(firstSaved.getId()).isNotEqualTo(secondSaved.getId());
        assertThat(mnistPersonalWeightsRepository.countByUserId(firstUser.getId())).isEqualTo(1);
        assertThat(mnistPersonalWeightsRepository.countByUserId(secondUser.getId())).isEqualTo(1);
        assertThat(mnistPersonalWeightsRepository.findByUserId(firstUser.getId())).isPresent();
        assertThat(mnistPersonalWeightsRepository.findByUserId(secondUser.getId())).isPresent();
    }

    @Test
    void getPersonalWeightsReturnsStoredDataWhenRowExists() {
        User user = userRepository.saveAndFlush(new User("mnist-get-user-01", "mnist-get-nick-01", "encoded"));
        MnistPersonalWeights saved = mnistPersonalWeightsService.saveOrUpdate(
                user.getId(),
                "{\"dense_2\":{\"weights\":[0.4],\"biases\":[0.5]}}",
                BigDecimal.valueOf(0.87)
        );
        entityManager.flush();
        entityManager.clear();

        GetMnistPersonalWeightsResponse response = mnistPersonalWeightsService.getPersonalWeights(user.getId());

        assertThat(response.exists()).isTrue();
        assertThat(response.weightsJson()).isEqualTo(saved.getWeightsJson());
        assertThat(response.bestAccuracy()).isEqualTo(saved.getBestAccuracy());
        assertThat(response.updatedAt()).isNotNull();
    }

    @Test
    void getPersonalWeightsReturnsEmptyWhenRowDoesNotExist() {
        User user = userRepository.saveAndFlush(new User("mnist-get-user-02", "mnist-get-nick-02", "encoded"));

        GetMnistPersonalWeightsResponse response = mnistPersonalWeightsService.getPersonalWeights(user.getId());

        assertThat(response).isEqualTo(GetMnistPersonalWeightsResponse.empty());
    }

    @Test
    void saveOrUpdateThrowsPayloadTooLargeWhenWeightsJsonExceedsUtf8ByteLimit() {
        User user = userRepository.saveAndFlush(new User("mnist-limit-user-01", "mnist-limit-nick-01", "encoded"));
        String oversizedWeightsJson = "가".repeat(2_700_000);

        assertThatThrownBy(() -> mnistPersonalWeightsService.saveOrUpdate(
                user.getId(),
                oversizedWeightsJson,
                BigDecimal.valueOf(0.91)
        ))
                .isInstanceOf(BusinessException.class)
                .hasMessage("MNIST 개인 가중치 요청 본문이 허용 크기를 초과했습니다.");
    }
}
