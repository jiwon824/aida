package com.ssafy.aida.domain.rag.service;

import com.ssafy.aida.domain.rag.dto.GetUserCardResponse;
import com.ssafy.aida.domain.rag.dto.RagInputCardDto;
import com.ssafy.aida.domain.rag.dto.RagInputCardItem;
import com.ssafy.aida.domain.rag.dto.SaveUserCardRequest;
import com.ssafy.aida.domain.rag.dto.SaveUserCardResponse;
import com.ssafy.aida.domain.rag.entity.RagKnowledgeCard;
import com.ssafy.aida.domain.rag.entity.RagUserPreferenceCard;
import com.ssafy.aida.domain.rag.event.RagUserCardSavedEvent;
import com.ssafy.aida.domain.rag.repository.RagKnowledgeCardRepository;
import com.ssafy.aida.domain.rag.repository.RagUserPreferenceCardRepository;
import java.util.List;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RagUserCardService {

    private static final String CARD_ID = "user-preference-card";
    private static final String OWNER_TYPE = "USER";
    private static final String OWNER_NAME = "나";
    private static final String TITLE = "내 취향 카드";

    private static final String SCENARIO_CODE_FAVORITE_FOOD = "RAG_FAVORITE_FOOD";
    private static final String SOURCE_TYPE_USER_PREFERENCE = "USER_PREFERENCE";

    private final RagUserPreferenceCardRepository userPreferenceCardRepository;
    private final RagKnowledgeCardRepository knowledgeCardRepository;
    private final ApplicationEventPublisher eventPublisher;

    public RagUserCardService(
            RagUserPreferenceCardRepository userPreferenceCardRepository,
            RagKnowledgeCardRepository knowledgeCardRepository,
            ApplicationEventPublisher eventPublisher
    ) {
        this.userPreferenceCardRepository = userPreferenceCardRepository;
        this.knowledgeCardRepository = knowledgeCardRepository;
        this.eventPublisher = eventPublisher;
    }

    @Transactional(readOnly = true)
    public GetUserCardResponse getUserCard(Long userId) {
        return userPreferenceCardRepository.findByUserId(userId)
                .map(card -> new GetUserCardResponse(true, toRagInputCardDto(card)))
                .orElse(new GetUserCardResponse(false, null));
    }

    @Transactional
    public SaveUserCardResponse saveUserCard(Long userId, SaveUserCardRequest request) {
        RagUserPreferenceCard card = userPreferenceCardRepository.findByUserId(userId)
                .map(existing -> {
                    existing.update(
                            request.favoriteColor(),
                            request.favoriteFood(),
                            request.yesterdayFood()
                    );
                    return existing;
                })
                .orElseGet(() -> userPreferenceCardRepository.save(new RagUserPreferenceCard(
                        userId,
                        request.favoriteColor(),
                        request.favoriteFood(),
                        request.yesterdayFood()
                )));

        upsertKnowledgeCard(userId, card);

        eventPublisher.publishEvent(new RagUserCardSavedEvent(userId));

        return toSaveResponse(card);
    }

    private void upsertKnowledgeCard(Long userId, RagUserPreferenceCard preferenceCard) {
        String content = composeRawText(preferenceCard);
        knowledgeCardRepository
                .findByScenarioCodeAndSourceTypeAndUserId(
                        SCENARIO_CODE_FAVORITE_FOOD,
                        SOURCE_TYPE_USER_PREFERENCE,
                        userId
                )
                .ifPresentOrElse(
                        existing -> {
                            existing.updateContent(content);
                            existing.updateSourceId(preferenceCard.getId());
                        },
                        () -> knowledgeCardRepository.save(new RagKnowledgeCard(
                                buildUserKnowledgeCardCode(userId),
                                OWNER_TYPE,
                                OWNER_NAME,
                                userId,
                                SCENARIO_CODE_FAVORITE_FOOD,
                                SOURCE_TYPE_USER_PREFERENCE,
                                preferenceCard.getId(),
                                TITLE,
                                content
                        ))
                );
    }

    private String buildUserKnowledgeCardCode(Long userId) {
        return "user-pref-" + userId + "-favorite-food";
    }

    private RagInputCardDto toRagInputCardDto(RagUserPreferenceCard card) {
        return new RagInputCardDto(
                CARD_ID,
                OWNER_TYPE,
                OWNER_NAME,
                TITLE,
                composeRawText(card),
                toItems(card)
        );
    }

    private SaveUserCardResponse toSaveResponse(RagUserPreferenceCard card) {
        return new SaveUserCardResponse(
                CARD_ID,
                OWNER_TYPE,
                OWNER_NAME,
                TITLE,
                composeRawText(card),
                toItems(card)
        );
    }

    private String composeRawText(RagUserPreferenceCard card) {
        return String.format(
                "나는 %s을(를) 제일 좋아하고, %s을(를) 좋아해. 어제는 %s을(를) 먹었어.",
                card.getFavoriteFood(),
                card.getFavoriteColor(),
                card.getYesterdayFood()
        );
    }

    private List<RagInputCardItem> toItems(RagUserPreferenceCard card) {
        return List.of(
                new RagInputCardItem("좋아하는 색깔", card.getFavoriteColor()),
                new RagInputCardItem("좋아하는 음식", card.getFavoriteFood()),
                new RagInputCardItem("어제 먹은 음식", card.getYesterdayFood())
        );
    }
}
