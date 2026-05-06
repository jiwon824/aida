from fastapi.testclient import TestClient

from app.api.embeddings import get_embedding_service
from app.main import app
from app.services.embedding_service import RebuildEmbeddingsResult


class FakeEmbeddingService:
    def __init__(self) -> None:
        self.commands = []

    def rebuild_embeddings(self, command):
        self.commands.append(command)
        return RebuildEmbeddingsResult(
            processed_count=3,
            created_or_updated_count=3,
            skipped_count=0,
            failed_count=0,
            embedding_model="test-embedding-model",
        )


def test_rebuild_embeddings_endpoint_returns_summary():
    fake_service = FakeEmbeddingService()
    app.dependency_overrides[get_embedding_service] = lambda: fake_service
    client = TestClient(app)

    try:
        response = client.post(
            "/internal/rag/embeddings/rebuild",
            json={
                "scenarioCode": "RAG_FAVORITE_FOOD",
                "sourceType": "VILLAGER_CARD",
                "force": True,
                "limit": 100,
            },
        )
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200
    assert response.json() == {
        "processedCount": 3,
        "createdOrUpdatedCount": 3,
        "skippedCount": 0,
        "failedCount": 0,
        "embeddingModel": "test-embedding-model",
    }
    assert len(fake_service.commands) == 1
    assert fake_service.commands[0].scenario_code == "RAG_FAVORITE_FOOD"
    assert fake_service.commands[0].source_type == "VILLAGER_CARD"
    assert fake_service.commands[0].user_id is None
    assert fake_service.commands[0].force is True
    assert fake_service.commands[0].limit == 100


def test_rebuild_embeddings_endpoint_accepts_user_id_for_user_preference():
    fake_service = FakeEmbeddingService()
    app.dependency_overrides[get_embedding_service] = lambda: fake_service
    client = TestClient(app)

    try:
        response = client.post(
            "/internal/rag/embeddings/rebuild",
            json={
                "scenarioCode": "RAG_FAVORITE_FOOD",
                "sourceType": "USER_PREFERENCE",
                "userId": 1,
                "force": True,
                "limit": 10,
            },
        )
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200
    assert fake_service.commands[0].user_id == 1


def test_rebuild_embeddings_endpoint_requires_user_id_for_user_preference():
    app.dependency_overrides[get_embedding_service] = lambda: FakeEmbeddingService()
    client = TestClient(app)

    try:
        response = client.post(
            "/internal/rag/embeddings/rebuild",
            json={
                "scenarioCode": "RAG_FAVORITE_FOOD",
                "sourceType": "USER_PREFERENCE",
                "force": True,
                "limit": 10,
            },
        )
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 422


def test_rebuild_embeddings_endpoint_rejects_user_id_for_villager_card():
    app.dependency_overrides[get_embedding_service] = lambda: FakeEmbeddingService()
    client = TestClient(app)

    try:
        response = client.post(
            "/internal/rag/embeddings/rebuild",
            json={
                "scenarioCode": "RAG_FAVORITE_FOOD",
                "sourceType": "VILLAGER_CARD",
                "userId": 1,
                "force": True,
                "limit": 10,
            },
        )
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 422


def test_rebuild_embeddings_endpoint_rejects_user_id_without_source_type():
    app.dependency_overrides[get_embedding_service] = lambda: FakeEmbeddingService()
    client = TestClient(app)

    try:
        response = client.post(
            "/internal/rag/embeddings/rebuild",
            json={
                "scenarioCode": "RAG_FAVORITE_FOOD",
                "userId": 1,
                "force": True,
                "limit": 10,
            },
        )
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 422


def test_rebuild_embeddings_endpoint_rejects_invalid_source_type():
    app.dependency_overrides[get_embedding_service] = lambda: FakeEmbeddingService()
    client = TestClient(app)

    try:
        response = client.post(
            "/internal/rag/embeddings/rebuild",
            json={
                "scenarioCode": "RAG_FAVORITE_FOOD",
                "sourceType": "USER_PREFRENCE",
                "force": True,
                "limit": 10,
            },
        )
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 422


def test_rebuild_embeddings_endpoint_rejects_blank_scenario_code():
    app.dependency_overrides[get_embedding_service] = lambda: FakeEmbeddingService()
    client = TestClient(app)

    try:
        response = client.post(
            "/internal/rag/embeddings/rebuild",
            json={
                "scenarioCode": "   ",
                "sourceType": "VILLAGER_CARD",
                "force": True,
                "limit": 100,
            },
        )
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 422


def test_rebuild_embeddings_endpoint_rejects_invalid_limit():
    app.dependency_overrides[get_embedding_service] = lambda: FakeEmbeddingService()
    client = TestClient(app)

    try:
        response = client.post(
            "/internal/rag/embeddings/rebuild",
            json={
                "scenarioCode": "RAG_FAVORITE_FOOD",
                "sourceType": "VILLAGER_CARD",
                "force": True,
                "limit": 0,
            },
        )
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 422
