package com.ssafy.aida.domain.rag.bootstrap;

import com.ssafy.aida.domain.rag.client.RagFastApiClient;
import com.ssafy.aida.domain.rag.dto.internal.EmbeddingSourceType;
import com.ssafy.aida.domain.rag.dto.internal.RebuildEmbeddingsRequest;
import com.ssafy.aida.domain.rag.dto.internal.RebuildEmbeddingsResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class RagVillagerEmbeddingBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(RagVillagerEmbeddingBootstrap.class);

    private static final String SCENARIO_CODE_FAVORITE_FOOD = "RAG_FAVORITE_FOOD";
    private static final boolean FORCE = false;
    private static final int LIMIT = 100;

    private final RagFastApiClient ragFastApiClient;

    public RagVillagerEmbeddingBootstrap(RagFastApiClient ragFastApiClient) {
        this.ragFastApiClient = ragFastApiClient;
    }

    @Override
    public void run(ApplicationArguments args) {
        RebuildEmbeddingsRequest request = new RebuildEmbeddingsRequest(
                SCENARIO_CODE_FAVORITE_FOOD,
                EmbeddingSourceType.VILLAGER_CARD,
                null,
                FORCE,
                LIMIT
        );

        try {
            RebuildEmbeddingsResponse response = ragFastApiClient.rebuildEmbeddings(request);
            log.info("Villager embedding bootstrap completed processed={} createdOrUpdated={} skipped={} failed={} model={}",
                    response.processedCount(),
                    response.createdOrUpdatedCount(),
                    response.skippedCount(),
                    response.failedCount(),
                    response.embeddingModel());
        } catch (RuntimeException e) {
            log.warn("Villager embedding bootstrap failed; you may need to trigger /internal/rag/embeddings/rebuild manually. cause={}",
                    e.getMessage());
        }
    }
}
