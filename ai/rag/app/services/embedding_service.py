import logging
from dataclasses import dataclass

from app.embeddings import (
    EmbeddingProvider,
    to_pgvector_str,
    validate_embedding_dimensions,
)
from app.repositories import RagEmbeddingRepository


logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class RebuildEmbeddingsCommand:
    scenario_code: str
    source_type: str | None
    user_id: int | None
    force: bool
    limit: int


@dataclass(frozen=True)
class RebuildEmbeddingsResult:
    processed_count: int
    created_or_updated_count: int
    skipped_count: int
    failed_count: int
    embedding_model: str


class EmbeddingService:
    def __init__(
        self,
        *,
        repository: RagEmbeddingRepository,
        provider: EmbeddingProvider,
        embedding_dimensions: int,
    ) -> None:
        self._repository = repository
        self._provider = provider
        self._embedding_dimensions = embedding_dimensions

    def rebuild_embeddings(
        self, command: RebuildEmbeddingsCommand
    ) -> RebuildEmbeddingsResult:
        logger.info(
            "Embedding rebuild request scenarioCode=%s sourceType=%s userId=%s force=%s limit=%s",
            command.scenario_code,
            command.source_type,
            command.user_id,
            command.force,
            command.limit,
        )

        targets = self._repository.fetch_embedding_targets(
            scenario_code=command.scenario_code,
            source_type=command.source_type,
            user_id=command.user_id,
            embedding_model=self._provider.model,
            force=command.force,
            limit=command.limit,
        )

        created_or_updated_count = 0
        failed_count = 0

        for card in targets.cards:
            try:
                embedding = self._provider.embed(card.content)
                validate_embedding_dimensions(embedding, self._embedding_dimensions)
                self._repository.upsert_embedding(
                    card_id=card.id,
                    embedding_model=self._provider.model,
                    embedding=to_pgvector_str(embedding),
                )
                created_or_updated_count += 1
            except Exception:
                failed_count += 1
                continue

        return RebuildEmbeddingsResult(
            processed_count=len(targets.cards),
            created_or_updated_count=created_or_updated_count,
            skipped_count=targets.skipped_count,
            failed_count=failed_count,
            embedding_model=self._provider.model,
        )
