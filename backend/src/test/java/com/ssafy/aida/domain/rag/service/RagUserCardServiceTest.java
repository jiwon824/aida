package com.ssafy.aida.domain.rag.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;

import com.ssafy.aida.domain.rag.dto.GetUserCardResponse;
import com.ssafy.aida.domain.rag.dto.SaveUserCardRequest;
import com.ssafy.aida.domain.rag.dto.SaveUserCardResponse;
import com.ssafy.aida.domain.rag.entity.RagKnowledgeCard;
import com.ssafy.aida.domain.rag.entity.RagUserPreferenceCard;
import com.ssafy.aida.domain.rag.event.RagUserCardSavedEvent;
import com.ssafy.aida.domain.rag.repository.RagKnowledgeCardRepository;
import com.ssafy.aida.domain.rag.repository.RagUserPreferenceCardRepository;
import com.ssafy.aida.domain.user.entity.User;
import com.ssafy.aida.domain.user.repository.UserRepository;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class RagUserCardServiceTest {

    @Mock
    private RagUserPreferenceCardRepository userPreferenceCardRepository;

    @Mock
    private RagKnowledgeCardRepository knowledgeCardRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    private RagUserCardService ragUserCardService;

    @BeforeEach
    void setUp() {
        ragUserCardService = new RagUserCardService(
                userPreferenceCardRepository,
                knowledgeCardRepository,
                userRepository,
                eventPublisher
        );
    }

    @Test
    void getUserCardReturnsResidentCardWithStableItemKeys() {
        given(userRepository.findById(1L)).willReturn(Optional.of(user(1L, "aida")));
        given(userPreferenceCardRepository.findByUserId(1L))
                .willReturn(Optional.of(preferenceCard(10L, 1L, "노란색", "오므라이스", "카레")));

        GetUserCardResponse response = ragUserCardService.getUserCard(1L);

        assertThat(response.exists()).isTrue();
        assertThat(response.card().cardId()).isEqualTo("user-pref-1-favorite-food");
        assertThat(response.card().cardType()).isEqualTo("RESIDENT_CARD");
        assertThat(response.card().ownerType()).isEqualTo("USER");
        assertThat(response.card().ownerName()).isEqualTo("aida");
        assertThat(response.card().title()).isEqualTo("주민 카드");
        assertThat(response.card().rawText()).contains("aida", "노란색", "오므라이스")
                .doesNotContain("카레");
        assertThat(response.card().items())
                .extracting("key")
                .containsExactly("nickname", "favoriteColor", "favoriteFood");
    }

    @Test
    void saveUserCardAcceptsMissingYesterdayFoodAndStoresResidentKnowledgeCard() {
        given(userRepository.findById(1L)).willReturn(Optional.of(user(1L, "aida")));
        given(userPreferenceCardRepository.findByUserId(1L)).willReturn(Optional.empty());
        given(userPreferenceCardRepository.save(org.mockito.ArgumentMatchers.any(RagUserPreferenceCard.class)))
                .willAnswer(invocation -> {
                    RagUserPreferenceCard card = invocation.getArgument(0);
                    ReflectionTestUtils.setField(card, "id", 10L);
                    return card;
                });
        given(knowledgeCardRepository.findByScenarioCodeAndSourceTypeAndUserId(
                "RAG_FAVORITE_FOOD",
                "USER_PREFERENCE",
                1L
        )).willReturn(Optional.empty());

        SaveUserCardResponse response = ragUserCardService.saveUserCard(
                1L,
                new SaveUserCardRequest("노란색", "오므라이스", null)
        );

        assertThat(response.card().cardId()).isEqualTo("user-pref-1-favorite-food");
        assertThat(response.card().cardType()).isEqualTo("RESIDENT_CARD");
        assertThat(response.card().items()).extracting("key")
                .containsExactly("nickname", "favoriteColor", "favoriteFood");
        assertThat(response.card().rawText()).contains("aida", "노란색", "오므라이스");

        ArgumentCaptor<RagKnowledgeCard> knowledgeCaptor = ArgumentCaptor.forClass(RagKnowledgeCard.class);
        verify(knowledgeCardRepository).save(knowledgeCaptor.capture());
        assertThat(knowledgeCaptor.getValue().getCode()).isEqualTo("user-pref-1-favorite-food");
        assertThat(knowledgeCaptor.getValue().getOwnerName()).isEqualTo("aida");
        assertThat(knowledgeCaptor.getValue().getTitle()).isEqualTo("주민 카드");
        assertThat(knowledgeCaptor.getValue().getContent()).doesNotContain("어제");

        verify(eventPublisher).publishEvent(org.mockito.ArgumentMatchers.any(RagUserCardSavedEvent.class));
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
}
