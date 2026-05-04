package com.ssafy.aida.domain.rag.event;

import com.ssafy.aida.domain.rag.client.RagFastApiClient;
import com.ssafy.aida.domain.rag.dto.internal.EmbeddingSourceType;
import com.ssafy.aida.domain.rag.dto.internal.RebuildEmbeddingsRequest;
import com.ssafy.aida.global.exception.BusinessException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class RagUserCardSavedEventListener {

    private static final Logger log = LoggerFactory.getLogger(RagUserCardSavedEventListener.class);

    private static final String SCENARIO_CODE_FAVORITE_FOOD = "RAG_FAVORITE_FOOD";
    private static final boolean FORCE_REBUILD = true;
    private static final int REBUILD_LIMIT = 10;

    private final RagFastApiClient ragFastApiClient;

    public RagUserCardSavedEventListener(RagFastApiClient ragFastApiClient) {
        this.ragFastApiClient = ragFastApiClient;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onUserCardSaved(RagUserCardSavedEvent event) {
        RebuildEmbeddingsRequest request = new RebuildEmbeddingsRequest(
                SCENARIO_CODE_FAVORITE_FOOD,
                EmbeddingSourceType.USER_PREFERENCE,
                event.userId(),
                FORCE_REBUILD,
                REBUILD_LIMIT
        );

        try {
            ragFastApiClient.rebuildEmbeddings(request);
        } catch (BusinessException e) {
            log.warn("RAG embedding rebuild failed after user card save userId={} status={} message={}",
                    event.userId(), e.getStatus(), e.getMessage());
        }
    }
}
