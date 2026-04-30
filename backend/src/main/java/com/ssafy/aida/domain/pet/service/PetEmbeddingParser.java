package com.ssafy.aida.domain.pet.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.aida.global.exception.BusinessException;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
public class PetEmbeddingParser {

    private static final TypeReference<List<Double>> EMBEDDING_LIST_TYPE = new TypeReference<>() {
    };

    private final ObjectMapper objectMapper;

    public PetEmbeddingParser(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public List<Double> parse(String embeddingJson) {
        try {
            return objectMapper.readValue(embeddingJson, EMBEDDING_LIST_TYPE);
        } catch (JsonProcessingException exception) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to parse embedding JSON.");
        }
    }
}

