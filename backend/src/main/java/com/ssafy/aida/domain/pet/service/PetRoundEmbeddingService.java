package com.ssafy.aida.domain.pet.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.domain.pet.dto.PetRoundEmbeddingRequest;
import com.ssafy.aida.domain.pet.dto.PetRoundEmbeddingResponse;
import com.ssafy.aida.domain.pet.entity.PetDatasetImage;
import com.ssafy.aida.domain.pet.entity.PetImageEmbedding;
import com.ssafy.aida.domain.pet.model.PetLabel;
import com.ssafy.aida.domain.pet.repository.PetDatasetImageRepository;
import com.ssafy.aida.domain.pet.repository.PetImageEmbeddingRepository;
import com.ssafy.aida.global.exception.BusinessException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PetRoundEmbeddingService {

    private static final String ROUND1 = "round1";
    private static final String ROUND2 = "round2";
    private static final String SOURCE_R2_TRAIN1_WEBP = "R2_TRAIN1_WEBP";
    private static final String SOURCE_R2_TRAIN2_WEBP = "R2_TRAIN2_WEBP";
    private static final String SOURCE_R1_COCOSSD = "R1_COCOSSD";

    private static final List<String> AUGMENT_ORDER = List.of(
            "none",
            "flip_lr",
            "rotate_p15",
            "rotate_m15"
    );

    private static final TypeReference<List<Double>> EMBEDDING_LIST_TYPE = new TypeReference<>() {
    };

    private final PetSessionTokenCodec petSessionTokenCodec;
    private final PetDatasetImageRepository petDatasetImageRepository;
    private final PetImageEmbeddingRepository petImageEmbeddingRepository;
    private final ObjectMapper objectMapper;

    public PetRoundEmbeddingService(
            PetSessionTokenCodec petSessionTokenCodec,
            PetDatasetImageRepository petDatasetImageRepository,
            PetImageEmbeddingRepository petImageEmbeddingRepository,
            ObjectMapper objectMapper
    ) {
        this.petSessionTokenCodec = petSessionTokenCodec;
        this.petDatasetImageRepository = petDatasetImageRepository;
        this.petImageEmbeddingRepository = petImageEmbeddingRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public PetRoundEmbeddingResponse getRoundTrainingEmbeddings(
            String sessionId,
            String round,
            PetRoundEmbeddingRequest request
    ) {
        validateRound(round);
        List<PetRoundEmbeddingRequest.LabeledItem> labeledItems = validateRequest(request);
        validateNoDuplicateDisplayIds(labeledItems);

        PetSessionTokenCodec.DecodedSession session = petSessionTokenCodec.decodeAndVerify(sessionId);
        Set<Long> allowedDisplayIds = round.equals(ROUND1)
                ? new HashSet<>(session.stage1Order())
                : new HashSet<>(session.stage2Order());
        validateDisplayIdsBelongToSession(labeledItems, allowedDisplayIds);

        List<Long> displayIds = labeledItems.stream()
                .map(PetRoundEmbeddingRequest.LabeledItem::displayImageId)
                .toList();
        Map<Long, PetDatasetImage> displayImageById = petDatasetImageRepository.findByIdInAndIsActiveTrue(displayIds).stream()
                .collect(Collectors.toMap(PetDatasetImage::getId, image -> image));
        if (displayImageById.size() != displayIds.size()) {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Some display images are missing or inactive.");
        }

        List<String> pairKeys = displayIds.stream()
                .map(id -> displayImageById.get(id).getPairKey())
                .toList();
        if (pairKeys.stream().anyMatch(key -> key == null || key.isBlank())) {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Display image pair_key is missing.");
        }

        List<String> sourceTypes = round.equals(ROUND1)
                ? List.of(SOURCE_R1_COCOSSD)
                : List.of(SOURCE_R2_TRAIN1_WEBP, SOURCE_R2_TRAIN2_WEBP);

        Map<String, List<PetDatasetImage>> sourceImagesByPairKey = petDatasetImageRepository
                .findByPairKeyInAndDataSourceTypeInAndIsActiveTrue(pairKeys, sourceTypes)
                .stream()
                .collect(Collectors.groupingBy(PetDatasetImage::getPairKey));

        Set<Long> sourceImageIds = sourceImagesByPairKey.values().stream()
                .flatMap(Collection::stream)
                .map(PetDatasetImage::getId)
                .collect(Collectors.toSet());
        if (sourceImageIds.isEmpty()) {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "No source images matched for requested display images.");
        }

        Map<Long, Map<String, PetImageEmbedding>> embeddingByImageIdAndAugment = buildEmbeddingMap(sourceImageIds);

        List<PetRoundEmbeddingResponse.TrainSample> samples = new ArrayList<>();
        List<PetRoundEmbeddingResponse.TrainSample> round2OnlySamples = new ArrayList<>();

        for (PetRoundEmbeddingRequest.LabeledItem item : labeledItems) {
            PetDatasetImage displayImage = displayImageById.get(item.displayImageId());
            List<PetDatasetImage> sourceImages = sourceImagesByPairKey.get(displayImage.getPairKey());
            if (sourceImages == null || sourceImages.isEmpty()) {
                throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "No source images found for pair_key: " + displayImage.getPairKey());
            }

            String normalizedLabel = normalizeLabel(item.label());
            for (PetDatasetImage sourceImage : sourceImages) {
                Map<String, PetImageEmbedding> byAugment = embeddingByImageIdAndAugment.get(sourceImage.getId());
                if (byAugment == null) {
                    throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Embedding not found for source image: " + sourceImage.getId());
                }

                for (String augment : AUGMENT_ORDER) {
                    PetImageEmbedding embedding = byAugment.get(augment);
                    if (embedding == null) {
                        throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Missing augment embedding: " + augment + " for source image: " + sourceImage.getId());
                    }
                    PetRoundEmbeddingResponse.TrainSample sample = toTrainSample(
                            sourceImage.getId(),
                            item.displayImageId(),
                            displayImage.getPairKey(),
                            normalizedLabel,
                            embedding
                    );
                    samples.add(sample);
                    if (round.equals(ROUND2) && isRound2SourceType(sourceImage.getDataSourceType())) {
                        round2OnlySamples.add(sample);
                    }
                }
            }
        }

        boolean duplicated = false;
        if (round.equals(ROUND2) && !round2OnlySamples.isEmpty()) {
            samples.addAll(round2OnlySamples);
            duplicated = true;
        }

        return new PetRoundEmbeddingResponse(
                round,
                samples,
                new PetRoundEmbeddingResponse.Stats(
                        sourceImageIds.size(),
                        samples.size(),
                        duplicated
                )
        );
    }

    private Map<Long, Map<String, PetImageEmbedding>> buildEmbeddingMap(Set<Long> sourceImageIds) {
        List<PetImageEmbedding> embeddings = petImageEmbeddingRepository
                .findByImageIdInAndAugmentTypeInAndIsActiveTrue(sourceImageIds, AUGMENT_ORDER);

        Map<Long, Map<String, PetImageEmbedding>> result = new HashMap<>();
        for (PetImageEmbedding embedding : embeddings) {
            result.computeIfAbsent(embedding.getImage().getId(), ignored -> new LinkedHashMap<>());
            Map<String, PetImageEmbedding> byAugment = result.get(embedding.getImage().getId());
            PetImageEmbedding existing = byAugment.get(embedding.getAugmentType());
            if (existing == null || existing.getId() < embedding.getId()) {
                byAugment.put(embedding.getAugmentType(), embedding);
            }
        }
        return result;
    }

    private PetRoundEmbeddingResponse.TrainSample toTrainSample(
            Long sourceImageId,
            Long displayImageId,
            String pairKey,
            String label,
            PetImageEmbedding embedding
    ) {
        return new PetRoundEmbeddingResponse.TrainSample(
                sourceImageId,
                displayImageId,
                pairKey,
                label,
                embedding.getAugmentType(),
                embedding.getVectorDim(),
                parseEmbedding(embedding.getEmbedding())
        );
    }

    private List<Double> parseEmbedding(String embeddingJson) {
        try {
            return objectMapper.readValue(embeddingJson, EMBEDDING_LIST_TYPE);
        } catch (JsonProcessingException exception) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to parse embedding JSON.");
        }
    }

    private String normalizeLabel(String label) {
        if (label == null) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "label is required.");
        }
        try {
            return PetLabel.valueOf(label.trim().toUpperCase()).name();
        } catch (IllegalArgumentException exception) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Unsupported label: " + label);
        }
    }

    private List<PetRoundEmbeddingRequest.LabeledItem> validateRequest(PetRoundEmbeddingRequest request) {
        if (request == null || request.labeledItems() == null || request.labeledItems().isEmpty()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "labeledItems is required.");
        }
        for (PetRoundEmbeddingRequest.LabeledItem item : request.labeledItems()) {
            if (item == null || item.displayImageId() == null) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "displayImageId is required.");
            }
            normalizeLabel(item.label());
        }
        return request.labeledItems();
    }

    private void validateRound(String round) {
        if (!ROUND1.equals(round) && !ROUND2.equals(round)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Unsupported round: " + round);
        }
    }

    private void validateNoDuplicateDisplayIds(List<PetRoundEmbeddingRequest.LabeledItem> labeledItems) {
        Set<Long> ids = new HashSet<>();
        for (PetRoundEmbeddingRequest.LabeledItem item : labeledItems) {
            if (!ids.add(item.displayImageId())) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "Duplicated displayImageId: " + item.displayImageId());
            }
        }
    }

    private void validateDisplayIdsBelongToSession(
            List<PetRoundEmbeddingRequest.LabeledItem> labeledItems,
            Set<Long> allowedDisplayIds
    ) {
        for (PetRoundEmbeddingRequest.LabeledItem item : labeledItems) {
            if (!allowedDisplayIds.contains(item.displayImageId())) {
                throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "displayImageId not allowed for this session/round: " + item.displayImageId());
            }
        }
    }

    private boolean isRound2SourceType(String dataSourceType) {
        return SOURCE_R2_TRAIN1_WEBP.equals(dataSourceType) || SOURCE_R2_TRAIN2_WEBP.equals(dataSourceType);
    }
}
