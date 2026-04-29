import pytest

from app.repositories import EmbeddingTargets, KnowledgeCard
from app.services.embedding_service import EmbeddingService, RebuildEmbeddingsCommand


class FakeRepository:
    def __init__(self, cards: list[KnowledgeCard], skipped_count: int = 0) -> None:
        self.cards = cards
        self.skipped_count = skipped_count
        self.upserts: list[dict] = []
        self.fail_card_ids: set[int] = set()
        self.last_user_id: int | None = None

    def fetch_embedding_targets(
        self,
        *,
        scenario_code: str,
        source_type: str | None,
        user_id: int | None,
        embedding_model: str,
        force: bool,
        limit: int,
    ) -> EmbeddingTargets:
        self.last_user_id = user_id
        return EmbeddingTargets(cards=self.cards[:limit], skipped_count=self.skipped_count)

    def upsert_embedding(
        self,
        *,
        card_id: int,
        embedding_model: str,
        embedding: str,
    ) -> None:
        if card_id in self.fail_card_ids:
            raise RuntimeError("upsert failed")

        self.upserts.append(
            {
                "card_id": card_id,
                "embedding_model": embedding_model,
                "embedding": embedding,
            }
        )


class FakeProvider:
    model = "test-embedding-model"

    def __init__(self, vector: list[float]) -> None:
        self.vector = vector
        self.inputs: list[str] = []
        self.fail_inputs: set[str] = set()

    def embed(self, text: str) -> list[float]:
        self.inputs.append(text)
        if text in self.fail_inputs:
            raise RuntimeError("embedding failed")
        return self.vector


def command() -> RebuildEmbeddingsCommand:
    return RebuildEmbeddingsCommand(
        scenario_code="RAG_FAVORITE_FOOD",
        source_type="VILLAGER_CARD",
        user_id=None,
        force=True,
        limit=100,
    )


def user_command() -> RebuildEmbeddingsCommand:
    return RebuildEmbeddingsCommand(
        scenario_code="RAG_FAVORITE_FOOD",
        source_type="USER_PREFERENCE",
        user_id=1,
        force=True,
        limit=100,
    )


def test_rebuild_embeddings_upserts_each_card():
    cards = [
        KnowledgeCard(id=1, code="villager-nami", content="nami content"),
        KnowledgeCard(id=2, code="villager-hoho", content="hoho content"),
        KnowledgeCard(id=3, code="villager-woni", content="woni content"),
    ]
    repository = FakeRepository(cards)
    provider = FakeProvider([0.1, 0.2, 0.3])
    service = EmbeddingService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
    )

    result = service.rebuild_embeddings(command())

    assert result.processed_count == 3
    assert result.created_or_updated_count == 3
    assert result.skipped_count == 0
    assert result.failed_count == 0
    assert provider.inputs == ["nami content", "hoho content", "woni content"]
    assert repository.upserts == [
        {
            "card_id": 1,
            "embedding_model": "test-embedding-model",
            "embedding": "[0.1,0.2,0.3]",
        },
        {
            "card_id": 2,
            "embedding_model": "test-embedding-model",
            "embedding": "[0.1,0.2,0.3]",
        },
        {
            "card_id": 3,
            "embedding_model": "test-embedding-model",
            "embedding": "[0.1,0.2,0.3]",
        },
    ]


def test_rebuild_embeddings_passes_user_id_to_repository():
    cards = [KnowledgeCard(id=1, code="user-1", content="user content")]
    repository = FakeRepository(cards)
    provider = FakeProvider([0.1, 0.2, 0.3])
    service = EmbeddingService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
    )

    service.rebuild_embeddings(user_command())

    assert repository.last_user_id == 1


def test_rebuild_embeddings_returns_zero_when_no_cards():
    repository = FakeRepository([])
    provider = FakeProvider([0.1, 0.2, 0.3])
    service = EmbeddingService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
    )

    result = service.rebuild_embeddings(command())

    assert result.processed_count == 0
    assert result.created_or_updated_count == 0
    assert result.skipped_count == 0
    assert result.failed_count == 0
    assert repository.upserts == []


def test_rebuild_embeddings_counts_embedding_failures_per_card():
    cards = [
        KnowledgeCard(id=1, code="villager-nami", content="nami content"),
        KnowledgeCard(id=2, code="villager-hoho", content="hoho content"),
    ]
    repository = FakeRepository(cards)
    provider = FakeProvider([0.1, 0.2, 0.3])
    provider.fail_inputs.add("hoho content")
    service = EmbeddingService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
    )

    result = service.rebuild_embeddings(command())

    assert result.processed_count == 2
    assert result.created_or_updated_count == 1
    assert result.failed_count == 1
    assert [upsert["card_id"] for upsert in repository.upserts] == [1]


def test_rebuild_embeddings_counts_dimension_mismatch_as_failure():
    cards = [KnowledgeCard(id=1, code="villager-nami", content="nami content")]
    repository = FakeRepository(cards)
    provider = FakeProvider([0.1, 0.2])
    service = EmbeddingService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
    )

    result = service.rebuild_embeddings(command())

    assert result.processed_count == 1
    assert result.created_or_updated_count == 0
    assert result.failed_count == 1
    assert repository.upserts == []


def test_rebuild_embeddings_counts_upsert_failures_per_card():
    cards = [
        KnowledgeCard(id=1, code="villager-nami", content="nami content"),
        KnowledgeCard(id=2, code="villager-hoho", content="hoho content"),
    ]
    repository = FakeRepository(cards)
    repository.fail_card_ids.add(2)
    provider = FakeProvider([0.1, 0.2, 0.3])
    service = EmbeddingService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
    )

    result = service.rebuild_embeddings(command())

    assert result.processed_count == 2
    assert result.created_or_updated_count == 1
    assert result.failed_count == 1
    assert [upsert["card_id"] for upsert in repository.upserts] == [1]


@pytest.mark.parametrize(
    ("skipped_count", "expected"),
    [(0, 0), (2, 2)],
)
def test_rebuild_embeddings_preserves_skipped_count(
    skipped_count: int, expected: int
):
    repository = FakeRepository([], skipped_count=skipped_count)
    provider = FakeProvider([0.1, 0.2, 0.3])
    service = EmbeddingService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
    )

    result = service.rebuild_embeddings(command())

    assert result.skipped_count == expected
