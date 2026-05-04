package com.ssafy.aida.domain.rag.service;

import com.ssafy.aida.domain.rag.client.RagFastApiClient;
import com.ssafy.aida.domain.rag.dto.AnswerMode;
import com.ssafy.aida.domain.rag.dto.GenerateRagAnswerRequest;
import com.ssafy.aida.domain.rag.dto.GenerateRagAnswerResponse;
import com.ssafy.aida.domain.rag.dto.RagInputCardDto;
import com.ssafy.aida.domain.rag.dto.RagInputCardItem;
import com.ssafy.aida.domain.rag.dto.RagRetrievedSource;
import com.ssafy.aida.domain.rag.dto.internal.FastApiRagAnswerRequest;
import com.ssafy.aida.domain.rag.dto.internal.FastApiRagAnswerResponse;
import com.ssafy.aida.domain.rag.entity.RagKnowledgeCard;
import com.ssafy.aida.domain.rag.entity.RagUserPreferenceCard;
import com.ssafy.aida.domain.rag.entity.RagVillagerCard;
import com.ssafy.aida.domain.rag.repository.RagKnowledgeCardRepository;
import com.ssafy.aida.domain.rag.repository.RagUserPreferenceCardRepository;
import com.ssafy.aida.domain.rag.repository.RagVillagerCardRepository;
import com.ssafy.aida.global.exception.BusinessException;
import com.ssafy.aida.global.exception.ErrorCode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RagAnswerService {

    private static final String OWNER_TYPE_USER = "USER";
    private static final String OWNER_TYPE_VILLAGER = "VILLAGER";
    private static final String SOURCE_TYPE_USER_PREFERENCE = "USER_PREFERENCE";
    private static final String SOURCE_TYPE_VILLAGER_CARD = "VILLAGER_CARD";

    private static final String USER_CARD_TITLE = "내 취향 카드";
    private static final String USER_CARD_OWNER_NAME = "나";

    private static final String SCENARIO_CODE_FAVORITE_FOOD = "RAG_FAVORITE_FOOD";
    private static final String TARGET_FIELD_KEY_FAVORITE_FOOD = "FAVORITE_FOOD";
    private static final String TARGET_FIELD_LABEL_FAVORITE_FOOD = "좋아하는 음식";

    private static final String LABEL_FAVORITE_COLOR = "좋아하는 색깔";
    private static final String LABEL_FAVORITE_FOOD = "좋아하는 음식";
    private static final String LABEL_YESTERDAY_FOOD = "어제 먹은 음식";

    private static final int DEFAULT_TOP_K = 3;

    private final RagFastApiClient ragFastApiClient;
    private final RagKnowledgeCardRepository ragKnowledgeCardRepository;
    private final RagVillagerCardRepository ragVillagerCardRepository;
    private final RagUserPreferenceCardRepository ragUserPreferenceCardRepository;

    public RagAnswerService(
            RagFastApiClient ragFastApiClient,
            RagKnowledgeCardRepository ragKnowledgeCardRepository,
            RagVillagerCardRepository ragVillagerCardRepository,
            RagUserPreferenceCardRepository ragUserPreferenceCardRepository
    ) {
        this.ragFastApiClient = ragFastApiClient;
        this.ragKnowledgeCardRepository = ragKnowledgeCardRepository;
        this.ragVillagerCardRepository = ragVillagerCardRepository;
        this.ragUserPreferenceCardRepository = ragUserPreferenceCardRepository;
    }

    @Transactional(readOnly = true)
    public GenerateRagAnswerResponse generateAnswer(Long userId, GenerateRagAnswerRequest request) {
        AnswerMode answerMode = request.answerMode();

        if (answerMode == AnswerMode.WITH_USER_CARD
                && ragUserPreferenceCardRepository.findByUserId(userId).isEmpty()) {
            throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND);
        }

        FastApiRagAnswerRequest fastApiRequest = new FastApiRagAnswerRequest(
                request.question(),
                SCENARIO_CODE_FAVORITE_FOOD,
                TARGET_FIELD_KEY_FAVORITE_FOOD,
                TARGET_FIELD_LABEL_FAVORITE_FOOD,
                answerMode,
                userId,
                DEFAULT_TOP_K
        );

        FastApiRagAnswerResponse fastApiResponse = ragFastApiClient.generateAnswer(fastApiRequest);

        if (fastApiResponse.candidateCardIds() == null || fastApiResponse.candidateCardIds().isEmpty()) {
            throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND);
        }

        List<RagKnowledgeCard> knowledgeCards = loadKnowledgeCards(fastApiResponse.candidateCardIds());
        Map<String, RagInputCardDto> cardByCode = buildCardDtos(knowledgeCards, userId);

        List<RagInputCardDto> candidateCards = orderByCandidateIds(fastApiResponse.candidateCardIds(), cardByCode);

        RagInputCardDto selectedCard = cardByCode.get(fastApiResponse.selectedCardId());
        if (selectedCard == null) {
            throw new BusinessException(HttpStatus.BAD_GATEWAY, "RAG 답변을 생성하지 못했습니다.");
        }

        List<RagRetrievedSource> retrievedSources = buildRetrievedSources(selectedCard);
        List<String> selectableTexts = buildSelectableTexts(selectedCard);

        return new GenerateRagAnswerResponse(
                answerMode,
                fastApiResponse.answer(),
                candidateCards,
                selectedCard,
                retrievedSources,
                fastApiResponse.usedUserCard(),
                selectableTexts
        );
    }

    private List<RagKnowledgeCard> loadKnowledgeCards(List<String> codes) {
        List<RagKnowledgeCard> cards = ragKnowledgeCardRepository.findByCodeIn(codes);
        if (cards.size() != new LinkedHashSet<>(codes).size()) {
            throw new BusinessException(HttpStatus.BAD_GATEWAY, "RAG 답변을 생성하지 못했습니다.");
        }
        return cards;
    }

    private Map<String, RagInputCardDto> buildCardDtos(List<RagKnowledgeCard> knowledgeCards, Long userId) {
        List<Long> villagerSourceIds = knowledgeCards.stream()
                .filter(card -> SOURCE_TYPE_VILLAGER_CARD.equals(card.getSourceType()))
                .map(RagKnowledgeCard::getSourceId)
                .toList();

        Map<Long, RagVillagerCard> villagersById = villagerSourceIds.isEmpty()
                ? Map.of()
                : ragVillagerCardRepository.findByIdIn(villagerSourceIds).stream()
                        .collect(java.util.stream.Collectors.toMap(RagVillagerCard::getId, c -> c));

        Map<String, RagInputCardDto> result = new HashMap<>();
        for (RagKnowledgeCard card : knowledgeCards) {
            result.put(card.getCode(), toInputCardDto(card, villagersById, userId));
        }
        return result;
    }

    private RagInputCardDto toInputCardDto(
            RagKnowledgeCard card,
            Map<Long, RagVillagerCard> villagersById,
            Long userId
    ) {
        if (SOURCE_TYPE_VILLAGER_CARD.equals(card.getSourceType())) {
            RagVillagerCard villager = villagersById.get(card.getSourceId());
            return new RagInputCardDto(
                    card.getCode(),
                    OWNER_TYPE_VILLAGER,
                    card.getOwnerName(),
                    card.getTitle(),
                    card.getContent(),
                    villager == null ? List.of() : toVillagerItems(villager)
            );
        }

        if (SOURCE_TYPE_USER_PREFERENCE.equals(card.getSourceType())) {
            Optional<RagUserPreferenceCard> userCard = ragUserPreferenceCardRepository.findByUserId(userId);
            return new RagInputCardDto(
                    card.getCode(),
                    OWNER_TYPE_USER,
                    USER_CARD_OWNER_NAME,
                    USER_CARD_TITLE,
                    card.getContent(),
                    userCard.map(this::toUserItems).orElse(List.of())
            );
        }

        return new RagInputCardDto(
                card.getCode(),
                card.getOwnerType(),
                card.getOwnerName(),
                card.getTitle(),
                card.getContent(),
                List.of()
        );
    }

    private List<RagInputCardItem> toVillagerItems(RagVillagerCard villager) {
        return List.of(
                new RagInputCardItem(LABEL_FAVORITE_COLOR, villager.getFavoriteColor()),
                new RagInputCardItem(LABEL_FAVORITE_FOOD, villager.getFavoriteFood()),
                new RagInputCardItem(LABEL_YESTERDAY_FOOD, villager.getYesterdayFood())
        );
    }

    private List<RagInputCardItem> toUserItems(RagUserPreferenceCard card) {
        return List.of(
                new RagInputCardItem(LABEL_FAVORITE_COLOR, card.getFavoriteColor()),
                new RagInputCardItem(LABEL_FAVORITE_FOOD, card.getFavoriteFood()),
                new RagInputCardItem(LABEL_YESTERDAY_FOOD, card.getYesterdayFood())
        );
    }

    private List<RagInputCardDto> orderByCandidateIds(List<String> ids, Map<String, RagInputCardDto> byCode) {
        List<RagInputCardDto> ordered = new ArrayList<>(ids.size());
        for (String id : ids) {
            RagInputCardDto card = byCode.get(id);
            if (card != null) {
                ordered.add(card);
            }
        }
        return ordered;
    }

    private List<RagRetrievedSource> buildRetrievedSources(RagInputCardDto selectedCard) {
        return selectedCard.items().stream()
                .filter(item -> TARGET_FIELD_LABEL_FAVORITE_FOOD.equals(item.label()))
                .map(item -> new RagRetrievedSource(selectedCard.cardId(), item.label(), item.value()))
                .toList();
    }

    private List<String> buildSelectableTexts(RagInputCardDto selectedCard) {
        String targetValue = selectedCard.items().stream()
                .filter(item -> TARGET_FIELD_LABEL_FAVORITE_FOOD.equals(item.label()))
                .map(RagInputCardItem::value)
                .findFirst()
                .orElse(null);

        List<String> texts = new ArrayList<>();
        if (selectedCard.ownerName() != null) {
            texts.add(selectedCard.ownerName());
        }
        if (targetValue != null) {
            texts.add(targetValue);
        }
        return texts;
    }
}
