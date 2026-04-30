package com.ssafy.aida.domain.pet.service;

import com.ssafy.aida.domain.pet.dto.PetImageGroupResponse;
import com.ssafy.aida.domain.pet.dto.PetImageResponse;
import com.ssafy.aida.domain.pet.dto.PetRandomImagesResponse;
import com.ssafy.aida.domain.pet.entity.PetDataset;
import com.ssafy.aida.domain.pet.entity.PetDatasetImage;
import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetSplit;
import com.ssafy.aida.domain.pet.policy.PetSplitSamplingPolicy;
import com.ssafy.aida.domain.pet.policy.PetSplitSamplingPolicy.GroupPolicy;
import com.ssafy.aida.domain.pet.repository.PetDatasetImageRepository;
import com.ssafy.aida.domain.pet.repository.PetDatasetRepository;
import com.ssafy.aida.global.exception.BusinessException;
import com.ssafy.aida.global.exception.ErrorCode;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;

@Service
public class PetRandomImageService {
    private static final String DISPLAY_SOURCE_TYPE = "DISPLAY";

    private final PetDatasetRepository petDatasetRepository;
    private final PetDatasetImageRepository petDatasetImageRepository;
    private final PetSplitSamplingPolicy samplingPolicy;
    private final PetImageUrlResolver imageUrlResolver;
    private final PetSessionTokenCodec petSessionTokenCodec;

    public PetRandomImageService(
            PetDatasetRepository petDatasetRepository,
            PetDatasetImageRepository petDatasetImageRepository,
            PetSplitSamplingPolicy samplingPolicy,
            PetImageUrlResolver imageUrlResolver,
            PetSessionTokenCodec petSessionTokenCodec
    ) {
        this.petDatasetRepository = petDatasetRepository;
        this.petDatasetImageRepository = petDatasetImageRepository;
        this.samplingPolicy = samplingPolicy;
        this.imageUrlResolver = imageUrlResolver;
        this.petSessionTokenCodec = petSessionTokenCodec;
    }

    @Transactional(readOnly = true)
    public PetRandomImagesResponse getRandomImages(String splitValue) {
        PetSplit split = PetSplit.from(splitValue);
        PetDataset dataset = findActiveDataset(split);
        Set<Long> selectedImageIds = new HashSet<>();

        List<PetImageGroupResponse> groups = samplingPolicy.getPolicies(split).stream()
                .map(groupPolicy -> createGroupResponse(dataset, groupPolicy, selectedImageIds))
                .toList();

        return PetRandomImagesResponse.of(split, groups);
    }

    @Transactional(readOnly = true)
    public PetRandomImagesResponse getRandomImages(String splitValue, String sessionId) {
        PetSplit split = PetSplit.from(splitValue);
        PetDataset dataset = findActiveDataset(split);
        PetSessionTokenCodec.DecodedSession session = petSessionTokenCodec.decodeAndVerify(sessionId);
        List<Long> orderedIds = pickSplitIds(split, session);
        validateCount(split, orderedIds);

        List<PetDatasetImage> found = petDatasetImageRepository.findAllById(orderedIds);
        Map<Long, PetDatasetImage> byId = new HashMap<>();
        for (PetDatasetImage image : found) {
            byId.put(image.getId(), image);
        }

        List<PetDatasetImage> orderedImages = new ArrayList<>(orderedIds.size());
        for (Long id : orderedIds) {
            PetDatasetImage image = byId.get(id);
            if (image == null
                    || !image.getIsActive()
                    || !DISPLAY_SOURCE_TYPE.equals(image.getDataSourceType())
                    || !dataset.getId().equals(image.getDataset().getId())) {
                throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Session images are invalid for split: " + split.getCode());
            }
            orderedImages.add(image);
        }

        List<PetImageGroupResponse> groups = new ArrayList<>();
        for (GroupPolicy policy : samplingPolicy.getPolicies(split)) {
            List<PetImageResponse> images = orderedImages.stream()
                    .filter(image -> image.getGroupTag() == policy.groupTag())
                    .map(this::createImageResponse)
                    .toList();
            if (images.size() != policy.requestedCount()) {
                throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Session group count mismatch: " + policy.groupTag());
            }
            groups.add(PetImageGroupResponse.of(
                    policy.groupTag(),
                    policy.label(),
                    policy.requestedCount(),
                    images
            ));
        }
        return PetRandomImagesResponse.of(split, groups);
    }

    private List<Long> pickSplitIds(PetSplit split, PetSessionTokenCodec.DecodedSession session) {
        return switch (split) {
            case TRAIN_STAGE1 -> session.stage1Order();
            case TRAIN_STAGE2 -> session.stage2Order();
            case TEST -> session.testIds();
        };
    }

    private void validateCount(PetSplit split, List<Long> ids) {
        int required = samplingPolicy.getPolicies(split).stream()
                .mapToInt(GroupPolicy::requestedCount)
                .sum();
        if (ids.size() != required) {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Session split count mismatch: " + split.getCode());
        }
    }

    private PetDataset findActiveDataset(PetSplit split) {
        return petDatasetRepository.findByCodeAndIsActiveTrue(split.getCode())
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND));
    }

    private PetImageGroupResponse createGroupResponse(
            PetDataset dataset,
            GroupPolicy groupPolicy,
            Set<Long> selectedImageIds
    ) {
        List<PetDatasetImage> candidates = findValidCandidates(
                dataset,
                groupPolicy.groupTag(),
                selectedImageIds
        );

        validateEnoughCandidates(candidates, groupPolicy.requestedCount());

        List<PetDatasetImage> sampledImages = sample(candidates, groupPolicy.requestedCount());
        List<PetImageResponse> imageResponses = sampledImages.stream()
                .map(this::createImageResponse)
                .toList();

        sampledImages.stream()
                .map(PetDatasetImage::getId)
                .forEach(selectedImageIds::add);

        return PetImageGroupResponse.of(
                groupPolicy.groupTag(),
                groupPolicy.label(),
                groupPolicy.requestedCount(),
                imageResponses
        );
    }

    private List<PetDatasetImage> findValidCandidates(
            PetDataset dataset,
            PetImageGroupTag groupTag,
            Set<Long> selectedImageIds
    ) {
        return petDatasetImageRepository.findByDatasetAndGroupTagAndDataSourceTypeAndIsActiveTrue(
                        dataset,
                        groupTag,
                        DISPLAY_SOURCE_TYPE
                ).stream()
                .filter(image -> !selectedImageIds.contains(image.getId()))
                .toList();
    }

    private void validateEnoughCandidates(List<PetDatasetImage> candidates, int requestedCount) {
        if (candidates.size() < requestedCount) {
            throw new BusinessException(ErrorCode.PET_IMAGE_SAMPLE_NOT_ENOUGH);
        }
    }

    private List<PetDatasetImage> sample(List<PetDatasetImage> candidates, int requestedCount) {
        List<PetDatasetImage> shuffledCandidates = new ArrayList<>(candidates);
        Collections.shuffle(shuffledCandidates);
        return new ArrayList<>(shuffledCandidates.subList(0, requestedCount));
    }

    private PetImageResponse createImageResponse(PetDatasetImage image) {
        String imageUrl;
        try {
            imageUrl = imageUrlResolver.resolve(image);
        } catch (RuntimeException exception) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "서버 오류가 발생했습니다.");
        }

        if (imageUrl == null) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "서버 오류가 발생했습니다.");
        }

        return PetImageResponse.of(
                image.getId(),
                image.getLabel(),
                image.getDataset().getCode(),
                image.getGroupTag(),
                imageUrl,
                image.getContentType(),
                image.getCreatedAt(),
                image.getColorTag(),
                image.getBackgroundTag()
        );
    }
}
