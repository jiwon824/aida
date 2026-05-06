package com.ssafy.aida.domain.rag.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

import com.ssafy.aida.domain.rag.client.RagFastApiClient;
import com.ssafy.aida.domain.rag.dto.AnswerMode;
import com.ssafy.aida.domain.rag.dto.GenerateRagAnswerRequest;
import com.ssafy.aida.domain.rag.dto.GenerateRagAnswerResponse;
import com.ssafy.aida.domain.rag.dto.internal.FastApiRagAnswerRequest;
import com.ssafy.aida.domain.rag.dto.internal.FastApiRagAnswerResponse;
import com.ssafy.aida.domain.rag.entity.RagKnowledgeCard;
import com.ssafy.aida.domain.rag.entity.RagUserPreferenceCard;
import com.ssafy.aida.domain.rag.entity.RagVillagerCard;
import com.ssafy.aida.domain.rag.repository.RagKnowledgeCardRepository;
import com.ssafy.aida.domain.rag.repository.RagUserPreferenceCardRepository;
import com.ssafy.aida.domain.rag.repository.RagVillagerCardRepository;
import com.ssafy.aida.domain.user.entity.User;
import com.ssafy.aida.domain.user.repository.UserRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class RagAnswerServiceTest {

    @Mock
    private RagFastApiClient ragFastApiClient;

    @Mock
    private RagKnowledgeCardRepository ragKnowledgeCardRepository;

    @Mock
    private RagVillagerCardRepository ragVillagerCardRepository;

    @Mock
    private RagUserPreferenceCardRepository ragUserPreferenceCardRepository;

    @Mock
    private UserRepository userRepository;

    private RagAnswerService ragAnswerService;

    @BeforeEach
    void setUp() {
        ragAnswerService = new RagAnswerService(
                ragFastApiClient,
                ragKnowledgeCardRepository,
                ragVillagerCardRepository,
                ragUserPreferenceCardRepository,
                userRepository
        );
    }

    @Test
    void withUserCardAlwaysReturnsResidentCardAndEmptyCandidates() {
        given(ragUserPreferenceCardRepository.findByUserId(1L))
                .willReturn(Optional.of(preferenceCard(10L, 1L, "노란색", "오므라이스", null)));
        given(ragFastApiClient.generateAnswer(org.mockito.ArgumentMatchers.any(FastApiRagAnswerRequest.class)))
                .willReturn(new FastApiRagAnswerResponse(
                        "호호는 김밥을 좋아해요.",
                        List.of("villager-hoho"),
                        "villager-hoho",
                        false,
                        "test-model"
                ));
        given(ragKnowledgeCardRepository.findByScenarioCodeAndSourceTypeAndUserId(
                "RAG_FAVORITE_FOOD",
                "USER_PREFERENCE",
                1L
        )).willReturn(Optional.of(userKnowledgeCard(99L, "user-pref-1-favorite-food", 1L, 10L)));
        given(userRepository.findById(1L)).willReturn(Optional.of(user(1L, "aida")));

        GenerateRagAnswerResponse response = ragAnswerService.generateAnswer(
                1L,
                new GenerateRagAnswerRequest("내가 좋아하는 음식이 뭐야?", AnswerMode.WITH_USER_CARD)
        );

        assertThat(response.usedUserCard()).isTrue();
        assertThat(response.candidateCards()).isEmpty();
        assertThat(response.selectedCard().cardId()).isEqualTo("user-pref-1-favorite-food");
        assertThat(response.selectedCard().cardType()).isEqualTo("RESIDENT_CARD");
        assertThat(response.selectedCard().ownerType()).isEqualTo("USER");
        assertThat(response.selectedCard().ownerName()).isEqualTo("aida");
        assertThat(response.retrievedSources()).extracting("key")
                .containsExactly("nickname", "favoriteColor", "favoriteFood");
        assertThat(response.answer()).contains("주민등록 책", "aida", "노란색", "오므라이스");
    }

    @Test
    void withoutUserCardKeepsFastApiVillagerSelection() {
        RagKnowledgeCard villagerKnowledgeCard = villagerKnowledgeCard(20L, "villager-hoho", 2L);
        RagVillagerCard villagerCard = villagerCard(2L, "호호", "초록색", "김밥", "우동");

        given(ragFastApiClient.generateAnswer(org.mockito.ArgumentMatchers.any(FastApiRagAnswerRequest.class)))
                .willReturn(new FastApiRagAnswerResponse(
                        "호호는 김밥을 좋아해요.",
                        List.of("villager-hoho"),
                        "villager-hoho",
                        false,
                        "test-model"
                ));
        given(ragKnowledgeCardRepository.findByCodeIn(List.of("villager-hoho")))
                .willReturn(List.of(villagerKnowledgeCard));
        given(ragVillagerCardRepository.findByIdIn(List.of(2L))).willReturn(List.of(villagerCard));

        GenerateRagAnswerResponse response = ragAnswerService.generateAnswer(
                1L,
                new GenerateRagAnswerRequest("내가 좋아하는 음식이 뭐야?", AnswerMode.WITHOUT_USER_CARD)
        );

        assertThat(response.usedUserCard()).isFalse();
        assertThat(response.candidateCards()).hasSize(1);
        assertThat(response.selectedCard().cardId()).isEqualTo("villager-hoho");
        assertThat(response.selectedCard().cardType()).isEqualTo("VILLAGER_CARD");
        assertThat(response.selectedCard().ownerType()).isEqualTo("VILLAGER");
        assertThat(response.retrievedSources()).extracting("key").containsExactly("favoriteFood");
        assertThat(response.selectableTexts()).containsExactly("호호", "김밥");
    }

    private User user(Long id, String nickname) {
        User user = new User(nickname, "encoded-password");
        ReflectionTestUtils.setField(user, "id", id);
        return user;
    }

    private RagUserPreferenceCard preferenceCard(
            Long id,
            Long userId,
            String favoriteColor,
            String favoriteFood,
            String yesterdayFood
    ) {
        RagUserPreferenceCard card = new RagUserPreferenceCard(userId, favoriteColor, favoriteFood, yesterdayFood);
        ReflectionTestUtils.setField(card, "id", id);
        return card;
    }

    private RagKnowledgeCard userKnowledgeCard(Long id, String code, Long userId, Long sourceId) {
        RagKnowledgeCard card = new RagKnowledgeCard(
                code,
                "USER",
                "aida",
                userId,
                "RAG_FAVORITE_FOOD",
                "USER_PREFERENCE",
                sourceId,
                "주민 카드",
                "aida는 노란색을 좋아하고, 오므라이스를 좋아해."
        );
        ReflectionTestUtils.setField(card, "id", id);
        return card;
    }

    private RagKnowledgeCard villagerKnowledgeCard(Long id, String code, Long sourceId) {
        RagKnowledgeCard card = new RagKnowledgeCard(
                code,
                "VILLAGER",
                "호호",
                null,
                "RAG_FAVORITE_FOOD",
                "VILLAGER_CARD",
                sourceId,
                "호호의 취향 카드",
                "호호는 김밥을 좋아해."
        );
        ReflectionTestUtils.setField(card, "id", id);
        return card;
    }

    private RagVillagerCard villagerCard(
            Long id,
            String ownerName,
            String favoriteColor,
            String favoriteFood,
            String yesterdayFood
    ) {
        RagVillagerCard card = instantiateVillagerCard();
        ReflectionTestUtils.setField(card, "id", id);
        ReflectionTestUtils.setField(card, "ownerName", ownerName);
        ReflectionTestUtils.setField(card, "favoriteColor", favoriteColor);
        ReflectionTestUtils.setField(card, "favoriteFood", favoriteFood);
        ReflectionTestUtils.setField(card, "yesterdayFood", yesterdayFood);
        return card;
    }

    private RagVillagerCard instantiateVillagerCard() {
        try {
            java.lang.reflect.Constructor<RagVillagerCard> constructor =
                    RagVillagerCard.class.getDeclaredConstructor();
            constructor.setAccessible(true);
            return constructor.newInstance();
        } catch (ReflectiveOperationException e) {
            throw new IllegalStateException(e);
        }
    }
}
