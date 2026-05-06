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
import com.ssafy.aida.domain.user.repository.UserRepository;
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

    private static final String CARD_TYPE_RESIDENT = "RESIDENT_CARD";
    private static final String CARD_TYPE_VILLAGER = "VILLAGER_CARD";
    private static final String CARD_TYPE_KNOWLEDGE = "KNOWLEDGE_CARD";

    private static final String USER_CARD_TITLE = "주민 카드";

    private static final String SCENARIO_CODE_FAVORITE_FOOD = "RAG_FAVORITE_FOOD";
    private static final String TARGET_FIELD_KEY_FAVORITE_FOOD = "FAVORITE_FOOD";
    private static final String TARGET_FIELD_LABEL_FAVORITE_FOOD = "좋아하는 음식";

    private static final String KEY_NICKNAME = "nickname";
    private static final String KEY_FAVORITE_COLOR = "favoriteColor";
    private static final String KEY_FAVORITE_FOOD = "favoriteFood";
    private static final String KEY_YESTERDAY_FOOD = "yesterdayFood";

    private static final String LABEL_NICKNAME = "닉네임";
    private static final String LABEL_FAVORITE_COLOR = "좋아하는 색";
    private static final String LABEL_FAVORITE_FOOD = "좋아하는 음식";
    private static final String LABEL_YESTERDAY_FOOD = "어제 먹은 음식";

    private static final int DEFAULT_TOP_K = 3;

    private final RagFastApiClient ragFastApiClient;
    private final RagKnowledgeCardRepository ragKnowledgeCardRepository;
    private final RagVillagerCardRepository ragVillagerCardRepository;
    private final RagUserPreferenceCardRepository ragUserPreferenceCardRepository;
    private final UserRepository userRepository;

    public RagAnswerService(
            RagFastApiClient ragFastApiClient,
            RagKnowledgeCardRepository ragKnowledgeCardRepository,
            RagVillagerCardRepository ragVillagerCardRepository,
            RagUserPreferenceCardRepository ragUserPreferenceCardRepository,
            UserRepository userRepository
    ) {
        this.ragFastApiClient = ragFastApiClient;
        this.ragKnowledgeCardRepository = ragKnowledgeCardRepository;
        this.ragVillagerCardRepository = ragVillagerCardRepository;
        this.ragUserPreferenceCardRepository = ragUserPreferenceCardRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public GenerateRagAnswerResponse generateAnswer(Long userId, GenerateRagAnswerRequest request) {
        AnswerMode answerMode = request.answerMode();

        if (answerMode == AnswerMode.WITH_USER_CARD
                && ragUserPreferenceCardRepository.findByUserId(userId).isEmpty()) {
            throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND);
        }

        FastApiRagAnswerResponse fastApiResponse = ragFastApiClient.generateAnswer(new FastApiRagAnswerRequest(
                request.question(),
                SCENARIO_CODE_FAVORITE_FOOD,
                TARGET_FIELD_KEY_FAVORITE_FOOD,
                TARGET_FIELD_LABEL_FAVORITE_FOOD,
                answerMode,
                userId,
                DEFAULT_TOP_K
        ));

        if (answerMode == AnswerMode.WITH_USER_CARD) {
            RagInputCardDto selectedCard = loadUserSelectedCard(userId);
            return new GenerateRagAnswerResponse(
                    answerMode,
                    buildResidentBookAnswer(selectedCard),
                    List.of(),
                    selectedCard,
                    buildRetrievedSources(selectedCard),
                    true,
                    buildSelectableTexts(selectedCard)
            );
        }

        if (fastApiResponse.candidateCardIds() == null || fastApiResponse.candidateCardIds().isEmpty()) {
            throw new BusinessException(ErrorCode.RESOURCE_NOT_FOUND);
        }

        List<RagKnowledgeCard> knowledgeCards = loadKnowledgeCards(fastApiResponse.candidateCardIds());
        Map<String, RagInputCardDto> cardByCode = buildCardDtos(knowledgeCards, userId);

        List<RagInputCardDto> candidateCards = orderByCandidateIds(fastApiResponse.candidateCardIds(), cardByCode);

        RagInputCardDto selectedCard = cardByCode.get(fastApiResponse.selectedCardId());
        if (selectedCard == null) {
            throw new BusinessException(HttpStatus.BAD_GATEWAY, "RAG answer generation failed.");
        }

        return new GenerateRagAnswerResponse(
                answerMode,
                fastApiResponse.answer(),
                candidateCards,
                selectedCard,
                buildRetrievedSources(selectedCard),
                fastApiResponse.usedUserCard(),
                buildSelectableTexts(selectedCard)
        );
    }

    private RagInputCardDto loadUserSelectedCard(Long userId) {
        RagKnowledgeCard userKnowledgeCard = ragKnowledgeCardRepository
                .findByScenarioCodeAndSourceTypeAndUserId(
                        SCENARIO_CODE_FAVORITE_FOOD,
                        SOURCE_TYPE_USER_PREFERENCE,
                        userId
                )
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND));

        return toInputCardDto(userKnowledgeCard, Map.of(), userId);
    }

    private List<RagKnowledgeCard> loadKnowledgeCards(List<String> codes) {
        List<RagKnowledgeCard> cards = ragKnowledgeCardRepository.findByCodeIn(codes);
        if (cards.size() != new LinkedHashSet<>(codes).size()) {
            throw new BusinessException(HttpStatus.BAD_GATEWAY, "RAG answer generation failed.");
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
                    CARD_TYPE_VILLAGER,
                    OWNER_TYPE_VILLAGER,
                    card.getOwnerName(),
                    card.getTitle(),
                    card.getContent(),
                    villager == null ? List.of() : toVillagerItems(villager)
            );
        }

        if (SOURCE_TYPE_USER_PREFERENCE.equals(card.getSourceType())) {
            String nickname = getNickname(userId);
            Optional<RagUserPreferenceCard> userCard = ragUserPreferenceCardRepository.findByUserId(userId);
            return new RagInputCardDto(
                    card.getCode(),
                    CARD_TYPE_RESIDENT,
                    OWNER_TYPE_USER,
                    nickname,
                    USER_CARD_TITLE,
                    card.getContent(),
                    userCard.map(preferenceCard -> toUserItems(nickname, preferenceCard)).orElse(List.of())
            );
        }

        return new RagInputCardDto(
                card.getCode(),
                CARD_TYPE_KNOWLEDGE,
                card.getOwnerType(),
                card.getOwnerName(),
                card.getTitle(),
                card.getContent(),
                List.of()
        );
    }

    private List<RagInputCardItem> toVillagerItems(RagVillagerCard villager) {
        return List.of(
                new RagInputCardItem(KEY_FAVORITE_COLOR, LABEL_FAVORITE_COLOR, villager.getFavoriteColor()),
                new RagInputCardItem(KEY_FAVORITE_FOOD, LABEL_FAVORITE_FOOD, villager.getFavoriteFood()),
                new RagInputCardItem(KEY_YESTERDAY_FOOD, LABEL_YESTERDAY_FOOD, villager.getYesterdayFood())
        );
    }

    private List<RagInputCardItem> toUserItems(String nickname, RagUserPreferenceCard card) {
        return List.of(
                new RagInputCardItem(KEY_NICKNAME, LABEL_NICKNAME, nickname),
                new RagInputCardItem(KEY_FAVORITE_COLOR, LABEL_FAVORITE_COLOR, card.getFavoriteColor()),
                new RagInputCardItem(KEY_FAVORITE_FOOD, LABEL_FAVORITE_FOOD, card.getFavoriteFood())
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
        if (OWNER_TYPE_USER.equals(selectedCard.ownerType())) {
            return selectedCard.items().stream()
                    .map(item -> new RagRetrievedSource(selectedCard.cardId(), item.key(), item.label(), item.value()))
                    .toList();
        }

        return selectedCard.items().stream()
                .filter(item -> KEY_FAVORITE_FOOD.equals(item.key()))
                .map(item -> new RagRetrievedSource(selectedCard.cardId(), item.key(), item.label(), item.value()))
                .toList();
    }

    private List<String> buildSelectableTexts(RagInputCardDto selectedCard) {
        String targetValue = selectedCard.items().stream()
                .filter(item -> KEY_FAVORITE_FOOD.equals(item.key()))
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

    private String buildResidentBookAnswer(RagInputCardDto card) {
        String nickname = getItemValue(card, KEY_NICKNAME);
        String favoriteColor = getItemValue(card, KEY_FAVORITE_COLOR);
        String favoriteFood = getItemValue(card, KEY_FAVORITE_FOOD);

        return String.format(
                "주민등록 책에서 찾았어요. 당신은 %s님이시고, 좋아하는 색은 %s, 좋아하는 음식은 %s예요.",
                nickname,
                favoriteColor,
                favoriteFood
        );
    }

    private String getItemValue(RagInputCardDto card, String key) {
        return card.items().stream()
                .filter(item -> key.equals(item.key()))
                .map(RagInputCardItem::value)
                .findFirst()
                .orElse("");
    }

    private String getNickname(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND))
                .getNickname();
    }
}
