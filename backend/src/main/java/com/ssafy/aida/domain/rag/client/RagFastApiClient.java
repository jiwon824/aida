package com.ssafy.aida.domain.rag.client;

import com.ssafy.aida.domain.rag.dto.internal.FastApiRagAnswerRequest;
import com.ssafy.aida.domain.rag.dto.internal.FastApiRagAnswerResponse;
import com.ssafy.aida.domain.rag.dto.internal.RebuildEmbeddingsRequest;
import com.ssafy.aida.domain.rag.dto.internal.RebuildEmbeddingsResponse;
import com.ssafy.aida.global.config.RagRestClientConfig;
import com.ssafy.aida.global.exception.BusinessException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

@Component
public class RagFastApiClient {

    private static final Logger log = LoggerFactory.getLogger(RagFastApiClient.class);

    private static final String ANSWER_PATH = "/internal/rag/answer";
    private static final String REBUILD_PATH = "/internal/rag/embeddings/rebuild";
    private static final String NOT_FOUND_MESSAGE = "대상을 찾을 수 없습니다.";
    private static final String VALIDATION_FAILED_MESSAGE = "유효성 검증에 실패했습니다.";
    private static final String UPSTREAM_ANSWER_FAILED_MESSAGE = "RAG 답변을 생성하지 못했습니다.";
    private static final String UPSTREAM_REBUILD_FAILED_MESSAGE = "RAG embedding 생성/갱신에 실패했습니다.";

    private final RestClient ragRestClient;

    public RagFastApiClient(@Qualifier(RagRestClientConfig.RAG_REST_CLIENT_BEAN) RestClient ragRestClient) {
        this.ragRestClient = ragRestClient;
    }

    public FastApiRagAnswerResponse generateAnswer(FastApiRagAnswerRequest request) {
        try {
            return ragRestClient.post()
                    .uri(ANSWER_PATH)
                    .body(request)
                    .retrieve()
                    .onStatus(HttpStatusCode::is4xxClientError, (req, res) -> {
                        HttpStatus resolved = HttpStatus.resolve(res.getStatusCode().value());
                        if (resolved == HttpStatus.NOT_FOUND) {
                            throw new BusinessException(HttpStatus.NOT_FOUND, NOT_FOUND_MESSAGE);
                        }
                        if (resolved == HttpStatus.UNPROCESSABLE_ENTITY) {
                            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, VALIDATION_FAILED_MESSAGE);
                        }
                        log.warn("FastAPI RAG answer returned 4xx status={}", res.getStatusCode().value());
                        throw new BusinessException(HttpStatus.BAD_GATEWAY, UPSTREAM_ANSWER_FAILED_MESSAGE);
                    })
                    .onStatus(HttpStatusCode::is5xxServerError, (req, res) -> {
                        log.warn("FastAPI RAG answer returned 5xx status={}", res.getStatusCode().value());
                        throw new BusinessException(HttpStatus.BAD_GATEWAY, UPSTREAM_ANSWER_FAILED_MESSAGE);
                    })
                    .body(FastApiRagAnswerResponse.class);
        } catch (BusinessException e) {
            throw e;
        } catch (ResourceAccessException e) {
            log.warn("FastAPI RAG answer connection failed", e);
            throw new BusinessException(HttpStatus.BAD_GATEWAY, UPSTREAM_ANSWER_FAILED_MESSAGE);
        } catch (RuntimeException e) {
            log.warn("FastAPI RAG answer call failed unexpectedly", e);
            throw new BusinessException(HttpStatus.BAD_GATEWAY, UPSTREAM_ANSWER_FAILED_MESSAGE);
        }
    }

    public RebuildEmbeddingsResponse rebuildEmbeddings(RebuildEmbeddingsRequest request) {
        try {
            return ragRestClient.post()
                    .uri(REBUILD_PATH)
                    .body(request)
                    .retrieve()
                    .onStatus(HttpStatusCode::is4xxClientError, (req, res) -> {
                        HttpStatus resolved = HttpStatus.resolve(res.getStatusCode().value());
                        if (resolved == HttpStatus.UNPROCESSABLE_ENTITY) {
                            throw new BusinessException(HttpStatus.UNPROCESSABLE_ENTITY, VALIDATION_FAILED_MESSAGE);
                        }
                        log.warn("FastAPI RAG rebuild returned 4xx status={}", res.getStatusCode().value());
                        throw new BusinessException(HttpStatus.BAD_GATEWAY, UPSTREAM_REBUILD_FAILED_MESSAGE);
                    })
                    .onStatus(HttpStatusCode::is5xxServerError, (req, res) -> {
                        log.warn("FastAPI RAG rebuild returned 5xx status={}", res.getStatusCode().value());
                        throw new BusinessException(HttpStatus.BAD_GATEWAY, UPSTREAM_REBUILD_FAILED_MESSAGE);
                    })
                    .body(RebuildEmbeddingsResponse.class);
        } catch (BusinessException e) {
            throw e;
        } catch (ResourceAccessException e) {
            log.warn("FastAPI RAG rebuild connection failed", e);
            throw new BusinessException(HttpStatus.BAD_GATEWAY, UPSTREAM_REBUILD_FAILED_MESSAGE);
        } catch (RuntimeException e) {
            log.warn("FastAPI RAG rebuild call failed unexpectedly", e);
            throw new BusinessException(HttpStatus.BAD_GATEWAY, UPSTREAM_REBUILD_FAILED_MESSAGE);
        }
    }
}
