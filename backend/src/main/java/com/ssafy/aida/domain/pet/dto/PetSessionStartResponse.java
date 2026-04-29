package com.ssafy.aida.domain.pet.dto;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public record PetSessionStartResponse(
        String sessionId,
        Instant issuedAt,
        Instant expiresAt,
        Map<String, List<Long>> displayOrder,
        String fixedTestSetId
) {
}

