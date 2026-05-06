package com.ssafy.aida.domain.pet.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.global.exception.BusinessException;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;
import java.util.Objects;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
public class PetSessionTokenCodec {

    private static final String HMAC_ALGORITHM = "HmacSHA256";
    private final ObjectMapper objectMapper;
    private final byte[] signingKey;

    public PetSessionTokenCodec(
            ObjectMapper objectMapper,
            @Value("${pet.session.signing-secret:pet-session-dev-secret-change-me}") String signingSecret
    ) {
        this.objectMapper = objectMapper;
        this.signingKey = signingSecret.getBytes(StandardCharsets.UTF_8);
    }

    public String encode(
            String sid,
            List<Long> stage1Order,
            List<Long> stage2Order,
            List<Long> testImageIds,
            String testSetId,
            Instant issuedAt,
            Instant expiresAt
    ) {
        SessionPayload payload = new SessionPayload(
                sid,
                stage1Order,
                stage2Order,
                testImageIds,
                testSetId,
                1,
                issuedAt.getEpochSecond(),
                expiresAt.getEpochSecond()
        );
        String payloadJson = toJson(payload);
        String payloadB64 = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(payloadJson.getBytes(StandardCharsets.UTF_8));
        String signatureB64 = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(sign(payloadJson));
        return payloadB64 + "." + signatureB64;
    }

    public DecodedSession decodeAndVerify(String token) {
        if (token == null || token.isBlank()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "sessionId is required.");
        }
        String[] parts = token.split("\\.");
        if (parts.length != 2) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "Invalid session token format.");
        }

        String payloadJson;
        try {
            payloadJson = new String(Base64.getUrlDecoder().decode(parts[0]), StandardCharsets.UTF_8);
        } catch (IllegalArgumentException exception) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "Invalid session token payload.");
        }

        byte[] expected = sign(payloadJson);
        byte[] actual;
        try {
            actual = Base64.getUrlDecoder().decode(parts[1]);
        } catch (IllegalArgumentException exception) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "Invalid session token signature.");
        }
        if (!Arrays.equals(expected, actual)) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "Session token signature mismatch.");
        }

        SessionPayload payload;
        try {
            payload = objectMapper.readValue(payloadJson, SessionPayload.class);
        } catch (JsonProcessingException exception) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "Invalid session token payload json.");
        }

        if (payload.exp() < Instant.now().getEpochSecond()) {
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "Session token expired.");
        }

        return new DecodedSession(
                payload.sid(),
                payload.s1o(),
                payload.s2o(),
                payload.ts(),
                payload.tsi(),
                payload.iat(),
                payload.exp()
        );
    }

    private String toJson(SessionPayload payload) {
        try {
            return objectMapper.writeValueAsString(payload);
        } catch (JsonProcessingException exception) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to serialize pet session token payload.");
        }
    }

    private byte[] sign(String payloadJson) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            mac.init(new SecretKeySpec(signingKey, HMAC_ALGORITHM));
            return mac.doFinal(payloadJson.getBytes(StandardCharsets.UTF_8));
        } catch (NoSuchAlgorithmException | InvalidKeyException exception) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to sign pet session token.");
        }
    }

    private record SessionPayload(
            String sid,
            List<Long> s1o,
            List<Long> s2o,
            List<Long> ts,
            String tsi,
            int v,
            long iat,
            long exp
    ) {
    }

    public record DecodedSession(
            String sid,
            List<Long> stage1Order,
            List<Long> stage2Order,
            List<Long> testIds,
            String fixedTestSetId,
            long issuedAt,
            long expiresAt
    ) {
        public DecodedSession {
            Objects.requireNonNull(stage1Order, "stage1Order must not be null");
            Objects.requireNonNull(stage2Order, "stage2Order must not be null");
            Objects.requireNonNull(testIds, "testIds must not be null");
        }
    }
}

