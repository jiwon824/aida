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
import com.ssafy.aida.domain.user.repository.UserRepository;
import com.ssafy.aida.global.exception.BusinessException;
import com.ssafy.aida.global.exception.ErrorCode;
import java.util.List;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RagUserCardService {

    private static final String CARD_TYPE_RESIDENT = "RESIDENT_CARD";
    private static final String OWNER_TYPE = "USER";
    private static final String TITLE = "주민 카드";

    private static final String KEY_NICKNAME = "nickname";
    private static final String KEY_FAVORITE_COLOR = "favoriteColor";
    private static final String KEY_FAVORITE_FOOD = "favoriteFood";

    private static final String SCENARIO_CODE_FAVORITE_FOOD = "RAG_FAVORITE_FOOD";
    private static final String SOURCE_TYPE_USER_PREFERENCE = "USER_PREFERENCE";

    private final RagUserPreferenceCardRepository userPreferenceCardRepository;
    private final RagKnowledgeCardRepository knowledgeCardRepository;
    private final UserRepository userRepository;
    private final ApplicationEventPublisher eventPublisher;

    public RagUserCardService(
            RagUserPreferenceCardRepository userPreferenceCardRepository,
            RagKnowledgeCardRepository knowledgeCardRepository,
            UserRepository userRepository,
            ApplicationEventPublisher eventPublisher
    ) {
        this.userPreferenceCardRepository = userPreferenceCardRepository;
        this.knowledgeCardRepository = knowledgeCardRepository;
        this.userRepository = userRepository;
        this.eventPublisher = eventPublisher;
    }

    @Transactional(readOnly = true)
    public GetUserCardResponse getUserCard(Long userId) {
        String nickname = getNickname(userId);

        return userPreferenceCardRepository.findByUserId(userId)
                .map(card -> new GetUserCardResponse(true, toRagInputCardDto(userId, nickname, card)))
                .orElse(new GetUserCardResponse(false, null));
    }

    @Transactional
    public SaveUserCardResponse saveUserCard(Long userId, SaveUserCardRequest request) {
        String nickname = getNickname(userId);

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

        upsertKnowledgeCard(userId, nickname, card);

        eventPublisher.publishEvent(new RagUserCardSavedEvent(userId));

        return toSaveResponse(userId, nickname, card);
    }

    private void upsertKnowledgeCard(Long userId, String nickname, RagUserPreferenceCard preferenceCard) {
        String content = composeRawText(nickname, preferenceCard);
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
                                nickname,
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

    private RagInputCardDto toRagInputCardDto(Long userId, String nickname, RagUserPreferenceCard card) {
        return new RagInputCardDto(
                buildUserKnowledgeCardCode(userId),
                CARD_TYPE_RESIDENT,
                OWNER_TYPE,
                nickname,
                TITLE,
                composeRawText(nickname, card),
                toItems(nickname, card)
        );
    }

    private SaveUserCardResponse toSaveResponse(Long userId, String nickname, RagUserPreferenceCard card) {
        return new SaveUserCardResponse(toRagInputCardDto(userId, nickname, card));
    }

    private String composeRawText(String nickname, RagUserPreferenceCard card) {
        return String.format(
                "%s는 %s을(를) 좋아하고, %s을(를) 좋아해.",
                nickname,
                card.getFavoriteColor(),
                card.getFavoriteFood()
        );
    }

    private List<RagInputCardItem> toItems(String nickname, RagUserPreferenceCard card) {
        return List.of(
                new RagInputCardItem(KEY_NICKNAME, "닉네임", nickname),
                new RagInputCardItem(KEY_FAVORITE_COLOR, "좋아하는 색", card.getFavoriteColor()),
                new RagInputCardItem(KEY_FAVORITE_FOOD, "좋아하는 음식", card.getFavoriteFood())
        );
    }

    private String getNickname(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND))
                .getNickname();
    }
}
