package com.ssafy.aida.domain.pet.service;

import com.ssafy.aida.domain.pet.dto.PetTestEmbeddingRequest;
import com.ssafy.aida.domain.pet.dto.PetTestEmbeddingResponse;
import com.ssafy.aida.domain.pet.entity.PetDatasetImage;
import com.ssafy.aida.domain.pet.entity.PetImageEmbedding;
import com.ssafy.aida.domain.pet.repository.PetDatasetImageRepository;
import com.ssafy.aida.domain.pet.repository.PetImageEmbeddingRepository;
import com.ssafy.aida.global.exception.BusinessException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PetTestEmbeddingService {

    private static final String ROUND1_TEST = "round1_test";
    private static final String ROUND2_TEST = "round2_test";
    private static final String AUGMENT_NONE = "none";
    private static final String SOURCE_TEST_WEBP = "TEST_WEBP";

    private final PetSessionTokenCodec petSessionTokenCodec;
    private final PetDatasetImageRepository petDatasetImageRepository;
    private final PetImageEmbeddingRepository petImageEmbeddingRepository;
    private final PetEmbeddingParser petEmbeddingParser;

    public PetTestEmbeddingService(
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
    public PetTestEmbeddingResponse getTestEmbeddings(
            String sessionId,
            String round,
            PetTestEmbeddingRequest request
    ) {
        validateRound(round);
        String fixedTestSetId = validateRequest(request);

        PetSessionTokenCodec.DecodedSession session = petSessionTokenCodec.decodeAndVerify(sessionId);
        if (!fixedTestSetId.equals(session.fixedTestSetId())) {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "fixedTestSetId does not match session.");
        }

        List<Long> testIds = session.testIds();
        if (testIds.isEmpty()) {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Session test ids are empty.");
        }

        Map<Long, PetDatasetImage> displayImageById = new HashMap<>();
        for (PetDatasetImage image : petDatasetImageRepository.findByIdInAndIsActiveTrue(testIds)) {
            displayImageById.put(image.getId(), image);
        }
        if (displayImageById.size() != testIds.size()) {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Some test display images are missing or inactive.");
        }

        List<String> pairKeys = testIds.stream()
                .map(id -> displayImageById.get(id).getPairKey())
                .toList();
        if (pairKeys.stream().anyMatch(key -> key == null || key.isBlank())) {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Display test image pair_key is missing.");
        }

        Map<String, List<PetDatasetImage>> testWebpByPairKey = new HashMap<>();
        for (PetDatasetImage image : petDatasetImageRepository.findByPairKeyInAndDataSourceTypeInAndIsActiveTrue(
                pairKeys,
                List.of(SOURCE_TEST_WEBP)
        )) {
            testWebpByPairKey.computeIfAbsent(image.getPairKey(), ignored -> new ArrayList<>()).add(image);
        }

        List<Long> testWebpImageIds = new ArrayList<>();
        Map<Long, PetDatasetImage> testWebpImageById = new HashMap<>();
        for (Long displayId : testIds) {
            String pairKey = displayImageById.get(displayId).getPairKey();
            List<PetDatasetImage> mapped = testWebpByPairKey.get(pairKey);
            if (mapped == null || mapped.isEmpty()) {
                throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "TEST_WEBP mapping missing for pair_key: " + pairKey);
            }
            PetDatasetImage target = mapped.get(0);
            testWebpImageIds.add(target.getId());
            testWebpImageById.put(target.getId(), target);
        }

        Map<Long, PetImageEmbedding> embeddingByImageId = new HashMap<>();
        for (PetImageEmbedding embedding : petImageEmbeddingRepository.findByImageIdInAndAugmentTypeInAndIsActiveTrue(
                testWebpImageIds,
                List.of(AUGMENT_NONE)
        )) {
            Long imageId = embedding.getImage().getId();
            PetImageEmbedding existing = embeddingByImageId.get(imageId);
            if (existing == null || existing.getId() < embedding.getId()) {
                embeddingByImageId.put(imageId, embedding);
            }
        }

        List<PetTestEmbeddingResponse.TestSample> samples = new ArrayList<>();
        for (Long displayId : testIds) {
            String pairKey = displayImageById.get(displayId).getPairKey();
            PetDatasetImage image = testWebpByPairKey.get(pairKey).get(0);
            Long imageId = image.getId();
            PetImageEmbedding embedding = embeddingByImageId.get(imageId);
            if (embedding == null) {
                throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Test embedding missing for image: " + imageId);
            }
            samples.add(new PetTestEmbeddingResponse.TestSample(
                    imageId,
                    displayId,
                    image.getGroupTag().name(),
                    image.getLabel().name(),
                    embedding.getVectorDim(),
                    petEmbeddingParser.parse(embedding.getEmbedding())
            ));
        }

        return new PetTestEmbeddingResponse(
                session.fixedTestSetId(),
                samples,
                samples.size()
        );
    }

    private void validateRound(String round) {
        if (!ROUND1_TEST.equals(round) && !ROUND2_TEST.equals(round)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Unsupported round: " + round);
        }
    }

    private String validateRequest(PetTestEmbeddingRequest request) {
        if (request == null || request.fixedTestSetId() == null || request.fixedTestSetId().isBlank()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "fixedTestSetId is required.");
        }
        return request.fixedTestSetId();
    }
}
