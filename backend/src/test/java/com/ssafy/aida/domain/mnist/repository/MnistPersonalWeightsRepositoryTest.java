package com.ssafy.aida.domain.mnist.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.ssafy.aida.domain.mnist.entity.MnistPersonalWeights;
import com.ssafy.aida.domain.user.entity.User;
import com.ssafy.aida.domain.user.repository.UserRepository;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

@DataJpaTest
class MnistPersonalWeightsRepositoryTest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MnistPersonalWeightsRepository mnistPersonalWeightsRepository;

    @Test
    void findByUserIdReturnsPersistedPersonalWeights() {
        User user = userRepository.saveAndFlush(new User("mnist-user-01", "mnist-nick-01", "encoded-password"));
        MnistPersonalWeights personalWeights = mnistPersonalWeightsRepository.saveAndFlush(new MnistPersonalWeights(
                user.getId(),
                "mnist-base-v1",
                "BASE64_ENCODED_WEIGHTS_DATA",
                120,
                BigDecimal.valueOf(0.91)
        ));

        assertThat(mnistPersonalWeightsRepository.findByUserId(user.getId()))
                .isPresent()
                .get()
                .extracting(
                        MnistPersonalWeights::getId,
                        MnistPersonalWeights::getUserId,
                        MnistPersonalWeights::getBaseModelVersion,
                        MnistPersonalWeights::getWeightsData,
                        MnistPersonalWeights::getSampleCount,
                        MnistPersonalWeights::getAccuracyAfter
                )
                .containsExactly(
                        personalWeights.getId(),
                        user.getId(),
                        "mnist-base-v1",
                        "BASE64_ENCODED_WEIGHTS_DATA",
                        120,
                        BigDecimal.valueOf(0.91)
                );
    }

    @Test
    void findByUserIdReturnsEmptyWhenPersonalWeightsDoNotExist() {
        User user = userRepository.saveAndFlush(new User("mnist-user-02", "mnist-nick-02", "encoded-password"));

        assertThat(mnistPersonalWeightsRepository.findByUserId(user.getId()))
                .isEmpty();
    }

    @Test
    void persistsNullableAccuracyAfter() {
        User user = userRepository.saveAndFlush(new User("mnist-user-03", "mnist-nick-03", "encoded-password"));
        MnistPersonalWeights personalWeights = mnistPersonalWeightsRepository.saveAndFlush(new MnistPersonalWeights(
                user.getId(),
                "mnist-base-v2",
                "BASE64_PAYLOAD_FOR_LAST_LAYER",
                64,
                null
        ));

        MnistPersonalWeights found = mnistPersonalWeightsRepository.findById(personalWeights.getId()).orElseThrow();

        assertThat(found.getUserId()).isEqualTo(user.getId());
        assertThat(found.getBaseModelVersion()).isEqualTo("mnist-base-v2");
        assertThat(found.getWeightsData()).isEqualTo("BASE64_PAYLOAD_FOR_LAST_LAYER");
        assertThat(found.getSampleCount()).isEqualTo(64);
        assertThat(found.getAccuracyAfter()).isNull();
    }
}
