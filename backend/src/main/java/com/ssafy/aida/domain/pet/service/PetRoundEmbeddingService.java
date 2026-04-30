package com.ssafy.aida.domain.pet.service;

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

    private final PetSessionTokenCodec petSessionTokenCodec;
    private final PetDatasetImageRepository petDatasetImageRepository;
    private final PetImageEmbeddingRepository petImageEmbeddingRepository;
    private final PetEmbeddingParser petEmbeddingParser;

    public PetRoundEmbeddingService(
            PetSessionTokenCodec petSessionTokenCodec,
            PetDatasetImageRepository petDatasetImageRepository,
            PetImageEmbeddingRepository petImageEmbeddingRepository,
            PetEmbeddingParser petEmbeddingParser
    ) {
        this.petSessionTokenCodec = petSessionTokenCodec;
        this.petDatasetImageRepository = petDatasetImageRepository;
        this.petImageEmbeddingRepository = petImageEmbeddingRepository;
        this.petEmbeddingParser = petEmbeddingParser;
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
        if (ROUND1.equals(round)) {
            return buildRound1Response(session, labeledItems);
        }
        return buildRound2Response(session, labeledItems);
    }

    private PetRoundEmbeddingResponse buildRound1Response(
            PetSessionTokenCodec.DecodedSession session,
            List<PetRoundEmbeddingRequest.LabeledItem> labeledItems
    ) {
        Set<Long> allowedDisplayIds = new HashSet<>(session.stage1Order());
        validateDisplayIdsBelongToSession(labeledItems, allowedDisplayIds);

        List<Long> displayIds = labeledItems.stream()
                .map(PetRoundEmbeddingRequest.LabeledItem::displayImageId)
                .toList();
        Map<Long, PetDatasetImage> displayImageById = getDisplayImageMap(displayIds);

        List<String> pairKeys = getPairKeys(displayIds, displayImageById);
        Map<String, List<PetDatasetImage>> sourceImagesByPairKey = getSourceImagesByPairKey(
                pairKeys,
                List.of(SOURCE_R1_COCOSSD)
        );
        Set<Long> sourceImageIds = collectSourceImageIds(sourceImagesByPairKey);
        Map<Long, Map<String, PetImageEmbedding>> embeddingByImageIdAndAugment = buildEmbeddingMap(sourceImageIds);

        List<PetRoundEmbeddingResponse.TrainSample> samples = new ArrayList<>();
        for (PetRoundEmbeddingRequest.LabeledItem item : labeledItems) {
            PetDatasetImage displayImage = displayImageById.get(item.displayImageId());
            String normalizedLabel = normalizeLabel(item.label());
            appendSamplesForDisplay(
                    samples,
                    displayImage,
                    normalizedLabel,
                    sourceImagesByPairKey,
                    embeddingByImageIdAndAugment,
                    List.of(SOURCE_R1_COCOSSD)
            );
        }

        return new PetRoundEmbeddingResponse(
                ROUND1,
                samples,
                new PetRoundEmbeddingResponse.Stats(
                        sourceImageIds.size(),
                        samples.size(),
                        false,
                        null,
                        null
                )
        );
    }

    private PetRoundEmbeddingResponse buildRound2Response(
            PetSessionTokenCodec.DecodedSession session,
            List<PetRoundEmbeddingRequest.LabeledItem> labeledItems
    ) {
        Set<Long> allowedStage2DisplayIds = new HashSet<>(session.stage2Order());
        validateDisplayIdsBelongToSession(labeledItems, allowedStage2DisplayIds);

        List<Long> round1DisplayIds = session.stage1Order();
        List<Long> round2DisplayIds = labeledItems.stream()
                .map(PetRoundEmbeddingRequest.LabeledItem::displayImageId)
                .toList();

        List<Long> allDisplayIds = new ArrayList<>(round1DisplayIds.size() + round2DisplayIds.size());
        allDisplayIds.addAll(round1DisplayIds);
        allDisplayIds.addAll(round2DisplayIds);

        Map<Long, PetDatasetImage> displayImageById = getDisplayImageMap(allDisplayIds);
        List<String> allPairKeys = getPairKeys(allDisplayIds, displayImageById);
        Map<String, List<PetDatasetImage>> sourceImagesByPairKey = getSourceImagesByPairKey(
                allPairKeys,
                List.of(SOURCE_R2_TRAIN1_WEBP, SOURCE_R2_TRAIN2_WEBP)
        );
        Set<Long> sourceImageIds = collectSourceImageIds(sourceImagesByPairKey);
        Map<Long, Map<String, PetImageEmbedding>> embeddingByImageIdAndAugment = buildEmbeddingMap(sourceImageIds);

        Map<Long, String> round2LabelByDisplayId = labeledItems.stream()
                .collect(Collectors.toMap(
                        PetRoundEmbeddingRequest.LabeledItem::displayImageId,
                        item -> normalizeLabel(item.label())
                ));

        List<PetRoundEmbeddingResponse.TrainSample> samples = new ArrayList<>();
        int round1ContributionCount = 0;
        int round2ContributionCount = 0;

        for (Long displayId : round1DisplayIds) {
            PetDatasetImage displayImage = requireDisplayImage(displayImageById, displayId);
            int beforeSize = samples.size();
            appendSamplesForDisplay(
                    samples,
                    displayImage,
                    fallbackRound1Label(displayImage),
                    sourceImagesByPairKey,
                    embeddingByImageIdAndAugment,
                    List.of(SOURCE_R2_TRAIN1_WEBP)
            );
            round1ContributionCount += samples.size() - beforeSize;
        }

        for (Long displayId : round2DisplayIds) {
            PetDatasetImage displayImage = requireDisplayImage(displayImageById, displayId);
            int beforeSize = samples.size();
            appendSamplesForDisplay(
                    samples,
                    displayImage,
                    round2LabelByDisplayId.get(displayId),
                    sourceImagesByPairKey,
                    embeddingByImageIdAndAugment,
                    List.of(SOURCE_R2_TRAIN1_WEBP, SOURCE_R2_TRAIN2_WEBP)
            );
            round2ContributionCount += samples.size() - beforeSize;
        }

        return new PetRoundEmbeddingResponse(
                ROUND2,
                samples,
                new PetRoundEmbeddingResponse.Stats(
                        sourceImageIds.size(),
                        samples.size(),
                        false,
                        round1ContributionCount,
                        round2ContributionCount
                )
        );
    }

    private void appendSamplesForDisplay(
            List<PetRoundEmbeddingResponse.TrainSample> samples,
            PetDatasetImage displayImage,
            String normalizedLabel,
            Map<String, List<PetDatasetImage>> sourceImagesByPairKey,
            Map<Long, Map<String, PetImageEmbedding>> embeddingByImageIdAndAugment,
            List<String> allowedSourceTypesInOrder
    ) {
        List<PetDatasetImage> sourceImages = sourceImagesByPairKey.get(displayImage.getPairKey());
        if (sourceImages == null || sourceImages.isEmpty()) {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "No source images found for pair_key: " + displayImage.getPairKey());
        }

        for (String sourceType : allowedSourceTypesInOrder) {
            for (PetDatasetImage sourceImage : sourceImages) {
                if (!sourceType.equals(sourceImage.getDataSourceType())) {
                    continue;
                }
                Map<String, PetImageEmbedding> byAugment = embeddingByImageIdAndAugment.get(sourceImage.getId());
                if (byAugment == null) {
                    throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Embedding not found for source image: " + sourceImage.getId());
                }
                for (String augment : AUGMENT_ORDER) {
                    PetImageEmbedding embedding = byAugment.get(augment);
                    if (embedding == null) {
                        throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Missing augment embedding: " + augment + " for source image: " + sourceImage.getId());
                    }
                    samples.add(toTrainSample(
                            sourceImage.getId(),
                            displayImage.getId(),
                            displayImage.getPairKey(),
                            normalizedLabel,
                            embedding
                    ));
                }
            }
        }
    }

    private Map<Long, PetDatasetImage> getDisplayImageMap(List<Long> displayIds) {
        Map<Long, PetDatasetImage> displayImageById = petDatasetImageRepository.findByIdInAndIsActiveTrue(displayIds).stream()
                .collect(Collectors.toMap(PetDatasetImage::getId, image -> image));
        if (displayImageById.size() != new HashSet<>(displayIds).size()) {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Some display images are missing or inactive.");
        }
        return displayImageById;
    }

    private List<String> getPairKeys(List<Long> displayIds, Map<Long, PetDatasetImage> displayImageById) {
        List<String> pairKeys = new ArrayList<>(displayIds.size());
        for (Long displayId : displayIds) {
            PetDatasetImage displayImage = requireDisplayImage(displayImageById, displayId);
            String pairKey = displayImage.getPairKey();
            if (pairKey == null || pairKey.isBlank()) {
                throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Display image pair_key is missing.");
            }
            pairKeys.add(pairKey);
        }
        return pairKeys;
    }

    private Map<String, List<PetDatasetImage>> getSourceImagesByPairKey(
            List<String> pairKeys,
            List<String> sourceTypes
    ) {
        return petDatasetImageRepository
                .findByPairKeyInAndDataSourceTypeInAndIsActiveTrue(pairKeys, sourceTypes)
                .stream()
                .collect(Collectors.groupingBy(PetDatasetImage::getPairKey));
    }

    private Set<Long> collectSourceImageIds(Map<String, List<PetDatasetImage>> sourceImagesByPairKey) {
        Set<Long> sourceImageIds = sourceImagesByPairKey.values().stream()
                .flatMap(Collection::stream)
                .map(PetDatasetImage::getId)
                .collect(Collectors.toSet());
        if (sourceImageIds.isEmpty()) {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "No source images matched for requested display images.");
        }
        return sourceImageIds;
    }

    private PetDatasetImage requireDisplayImage(Map<Long, PetDatasetImage> displayImageById, Long displayId) {
        PetDatasetImage displayImage = displayImageById.get(displayId);
        if (displayImage == null) {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Some display images are missing or inactive.");
        }
        return displayImage;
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
                petEmbeddingParser.parse(embedding.getEmbedding())
        );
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

    private String fallbackRound1Label(PetDatasetImage displayImage) {
        return displayImage.getLabel().name();
    }
}
