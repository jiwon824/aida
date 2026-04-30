package com.ssafy.aida.domain.rag.service;

import com.ssafy.aida.domain.rag.dto.GetUserCardResponse;
import com.ssafy.aida.domain.rag.dto.RagInputCardDto;
import com.ssafy.aida.domain.rag.dto.RagInputCardItem;
import com.ssafy.aida.domain.rag.dto.SaveUserCardRequest;
import com.ssafy.aida.domain.rag.dto.SaveUserCardResponse;
import com.ssafy.aida.domain.rag.entity.RagUserPreferenceCard;
import com.ssafy.aida.domain.rag.repository.RagUserPreferenceCardRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RagUserCardService {

    private static final String CARD_ID = "user-preference-card";
    private static final String OWNER_TYPE = "USER";
    private static final String OWNER_NAME = "나";
    private static final String TITLE = "내 취향 카드";

    private final RagUserPreferenceCardRepository repository;

    public RagUserCardService(RagUserPreferenceCardRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public GetUserCardResponse getUserCard(Long userId) {
        return repository.findByUserId(userId)
                .map(card -> new GetUserCardResponse(true, toRagInputCardDto(card)))
                .orElse(new GetUserCardResponse(false, null));
    }

    @Transactional
    public SaveUserCardResponse saveUserCard(Long userId, SaveUserCardRequest request) {
        RagUserPreferenceCard card = repository.findByUserId(userId)
                .map(existing -> {
                    existing.update(
                            request.favoriteColor(),
                            request.favoriteFood(),
                            request.yesterdayFood()
                    );
                    return existing;
                })
                .orElseGet(() -> repository.save(new RagUserPreferenceCard(
                        userId,
                        request.favoriteColor(),
                        request.favoriteFood(),
                        request.yesterdayFood()
                )));

        return toSaveResponse(card);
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
