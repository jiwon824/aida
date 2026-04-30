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

        Map<Long, PetDatasetImage> imageById = new HashMap<>();
        for (PetDatasetImage image : petDatasetImageRepository.findByIdInAndIsActiveTrue(testIds)) {
            imageById.put(image.getId(), image);
        }
        if (imageById.size() != testIds.size()) {
            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Some test images are missing or inactive.");
        }

        Map<Long, PetImageEmbedding> embeddingByImageId = new HashMap<>();
        for (PetImageEmbedding embedding : petImageEmbeddingRepository.findByImageIdInAndAugmentTypeInAndIsActiveTrue(
                testIds,
                List.of(AUGMENT_NONE)
        )) {
            Long imageId = embedding.getImage().getId();
            PetImageEmbedding existing = embeddingByImageId.get(imageId);
            if (existing == null || existing.getId() < embedding.getId()) {
                embeddingByImageId.put(imageId, embedding);
            }
        }

        List<PetTestEmbeddingResponse.TestSample> samples = new ArrayList<>();
        for (Long imageId : testIds) {
            PetDatasetImage image = imageById.get(imageId);
            PetImageEmbedding embedding = embeddingByImageId.get(imageId);
            if (embedding == null) {
                throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, "Test embedding missing for image: " + imageId);
            }
            samples.add(new PetTestEmbeddingResponse.TestSample(
                    imageId,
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

