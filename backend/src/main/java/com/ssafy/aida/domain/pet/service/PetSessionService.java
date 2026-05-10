package com.ssafy.aida.domain.pet.service;

import com.ssafy.aida.domain.pet.dto.PetSessionStartRequest;
import com.ssafy.aida.domain.pet.dto.PetSessionStartResponse;
import com.ssafy.aida.domain.pet.entity.PetDataset;
import com.ssafy.aida.domain.pet.entity.PetDatasetImage;
import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetLabel;
import com.ssafy.aida.domain.pet.model.PetSplit;
import com.ssafy.aida.domain.pet.policy.PetSplitSamplingPolicy;
import com.ssafy.aida.domain.pet.policy.PetSplitSamplingPolicy.GroupPolicy;
import com.ssafy.aida.domain.pet.repository.PetDatasetImageRepository;
import com.ssafy.aida.domain.pet.repository.PetDatasetRepository;
import com.ssafy.aida.global.exception.BusinessException;
import com.ssafy.aida.global.exception.ErrorCode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PetSessionService {

    private static final String DISPLAY_SOURCE_TYPE = "DISPLAY";

    private final PetDatasetRepository petDatasetRepository;
    private final PetDatasetImageRepository petDatasetImageRepository;
    private final PetSplitSamplingPolicy samplingPolicy;
    private final PetSessionTokenCodec tokenCodec;
    private final int maxShuffleRetries;
    private final long ttlMinutes;

    public PetSessionService(
            PetDatasetRepository petDatasetRepository,
            PetDatasetImageRepository petDatasetImageRepository,
            PetSplitSamplingPolicy samplingPolicy,
            PetSessionTokenCodec tokenCodec,
            @Value("${pet.session.max-shuffle-retries:200}") int maxShuffleRetries,
            @Value("${pet.session.ttl-minutes:60}") long ttlMinutes
    ) {
        this.petDatasetRepository = petDatasetRepository;
        this.petDatasetImageRepository = petDatasetImageRepository;
        this.samplingPolicy = samplingPolicy;
        this.tokenCodec = tokenCodec;
        this.maxShuffleRetries = maxShuffleRetries;
        this.ttlMinutes = ttlMinutes;
    }

    @Transactional(readOnly = true)
    public PetSessionStartResponse startSession(PetSessionStartRequest request) {
        String mode = request == null ? "default" : request.normalizedMode();
        if (!"default".equals(mode)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Unsupported mode: " + mode);
        }

        List<LabeledImageId> stage1Selected = sampleSplitImages(PetSplit.TRAIN_STAGE1);
        List<LabeledImageId> stage2Selected = sampleSplitImages(PetSplit.TRAIN_STAGE2);
        List<LabeledImageId> testSelected = sampleSplitImages(PetSplit.TEST);

        List<Long> stage1Order = buildDisplayOrder(stage1Selected);
        List<Long> stage2Order = buildDisplayOrder(stage2Selected);
        List<Long> testImageIds = testSelected.stream().map(LabeledImageId::imageId).toList();

        String fixedTestSetId = "TEST_SET_" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase();
        String rawSessionId = "pet_sess_" + UUID.randomUUID().toString().replace("-", "");

        Instant issuedAt = Instant.now();
        Instant expiresAt = issuedAt.plusSeconds(ttlMinutes * 60L);

        String sessionId = tokenCodec.encode(
                rawSessionId,
                stage1Order,
                stage2Order,
                testImageIds,
                fixedTestSetId,
                issuedAt,
                expiresAt
        );

        Map<String, List<Long>> displayOrder = new LinkedHashMap<>();
        displayOrder.put(PetSplit.TRAIN_STAGE1.getCode(), stage1Order);
        displayOrder.put(PetSplit.TRAIN_STAGE2.getCode(), stage2Order);
        displayOrder.put(PetSplit.TEST.getCode(), testImageIds);

        return new PetSessionStartResponse(
                sessionId,
                issuedAt,
                expiresAt,
                displayOrder,
                fixedTestSetId
        );
    }

    private List<LabeledImageId> sampleSplitImages(PetSplit split) {
        PetDataset dataset = petDatasetRepository.findByCodeAndIsActiveTrue(split.getCode())
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND));

        Set<Long> selectedImageIds = new HashSet<>();
        List<LabeledImageId> selected = new ArrayList<>();
        for (GroupPolicy policy : samplingPolicy.getPolicies(split)) {
            List<PetDatasetImage> candidates = petDatasetImageRepository
                    .findByDatasetAndGroupTagAndDataSourceTypeAndIsActiveTrue(
                            dataset,
                            policy.groupTag(),
                            DISPLAY_SOURCE_TYPE
                    ).stream()
                    .filter(image -> !selectedImageIds.contains(image.getId()))
                    .toList();

            if (candidates.size() < policy.requestedCount()) {
                throw new BusinessException(ErrorCode.PET_IMAGE_SAMPLE_NOT_ENOUGH);
            }

            List<PetDatasetImage> shuffled = new ArrayList<>(candidates);
            Collections.shuffle(shuffled);
            List<PetDatasetImage> sampled = shuffled.subList(0, policy.requestedCount());
            for (PetDatasetImage image : sampled) {
                selectedImageIds.add(image.getId());
                selected.add(new LabeledImageId(
                        image.getId(),
                        image.getLabel(),
                        image.getGroupTag()
                ));
            }
        }
        return selected;
    }

    private List<Long> buildDisplayOrder(List<LabeledImageId> selected) {
        List<LabeledImageId> bestOrder = new ArrayList<>(selected);
        int bestPenalty = Integer.MAX_VALUE;

        for (int attempt = 0; attempt < maxShuffleRetries; attempt++) {
            List<LabeledImageId> attemptOrder = buildOneOrder(selected);
            int penalty = evaluatePenalty(attemptOrder);
            if (penalty < bestPenalty) {
                bestPenalty = penalty;
                bestOrder = attemptOrder;
            }
            if (penalty == 0) {
                break;
            }
        }
        return bestOrder.stream().map(LabeledImageId::imageId).toList();
    }

    private List<LabeledImageId> buildOneOrder(List<LabeledImageId> selected) {
        Map<PetLabel, List<LabeledImageId>> pool = new HashMap<>();
        pool.put(PetLabel.CAT, new ArrayList<>());
        pool.put(PetLabel.DOG, new ArrayList<>());
        for (LabeledImageId item : selected) {
            pool.computeIfAbsent(item.label(), key -> new ArrayList<>()).add(item);
        }
        pool.values().forEach(Collections::shuffle);

        List<LabeledImageId> result = new ArrayList<>(selected.size());
        while (result.size() < selected.size()) {
            LabeledImageId next = pickNext(result, pool);
            if (next == null) {
                break;
            }
            result.add(next);
            pool.get(next.label()).remove(next);
        }
        return result;
    }

    private LabeledImageId pickNext(List<LabeledImageId> result, Map<PetLabel, List<LabeledImageId>> pool) {
        List<LabeledImageId> candidates = new ArrayList<>();
        pool.values().forEach(candidates::addAll);
        if (candidates.isEmpty()) {
            return null;
        }

        List<LabeledImageId> valid = candidates.stream()
                .filter(candidate -> !createsTripleStreak(result, candidate))
                .toList();
        if (valid.isEmpty()) {
            valid = candidates;
        }

        return valid.stream()
                .min(Comparator.comparingInt(candidate -> candidatePenalty(result, candidate)))
                .orElse(null);
    }

    private boolean createsTripleStreak(List<LabeledImageId> result, LabeledImageId candidate) {
        int size = result.size();
        if (size < 2) {
            return false;
        }
        PetLabel last = result.get(size - 1).label();
        PetLabel secondLast = result.get(size - 2).label();
        return Objects.equals(last, secondLast) && Objects.equals(last, candidate.label());
    }

    private int candidatePenalty(List<LabeledImageId> result, LabeledImageId candidate) {
        int penalty = 0;
        int size = result.size();
        if (size >= 3) {
            PetLabel a = result.get(size - 3).label();
            PetLabel b = result.get(size - 2).label();
            PetLabel c = result.get(size - 1).label();
            if (Objects.equals(a, c) && !Objects.equals(a, b) && Objects.equals(candidate.label(), b)) {
                penalty += 2;
            }
        }
        if (size >= 1 && Objects.equals(result.get(size - 1).label(), candidate.label())) {
            penalty += 1;
        }
        if (size >= 1 && Objects.equals(result.get(size - 1).groupTag(), candidate.groupTag())) {
            penalty += 3;
        }
        if (size >= 2
                && Objects.equals(result.get(size - 2).groupTag(), result.get(size - 1).groupTag())
                && Objects.equals(result.get(size - 1).groupTag(), candidate.groupTag())) {
            penalty += 10;
        }
        return penalty;
    }

    private int evaluatePenalty(List<LabeledImageId> order) {
        int penalty = 0;
        for (int i = 2; i < order.size(); i++) {
            PetLabel a = order.get(i - 2).label();
            PetLabel b = order.get(i - 1).label();
            PetLabel c = order.get(i).label();
            if (Objects.equals(a, b) && Objects.equals(b, c)) {
                penalty += 10;
            }
        }
        for (int i = 3; i < order.size(); i++) {
            PetLabel a = order.get(i - 3).label();
            PetLabel b = order.get(i - 2).label();
            PetLabel c = order.get(i - 1).label();
            PetLabel d = order.get(i).label();
            if (Objects.equals(a, c) && Objects.equals(b, d) && !Objects.equals(a, b)) {
                penalty += 1;
            }
        }
        for (int i = 1; i < order.size(); i++) {
            if (Objects.equals(order.get(i - 1).groupTag(), order.get(i).groupTag())) {
                penalty += 3;
            }
        }
        for (int i = 2; i < order.size(); i++) {
            if (Objects.equals(order.get(i - 2).groupTag(), order.get(i - 1).groupTag())
                    && Objects.equals(order.get(i - 1).groupTag(), order.get(i).groupTag())) {
                penalty += 10;
            }
        }
        return penalty;
    }

    private record LabeledImageId(
            Long imageId,
            PetLabel label,
            PetImageGroupTag groupTag
    ) {
    }
}

