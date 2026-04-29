from fastapi.testclient import TestClient

from app.api.rag import get_rag_answer_service
from app.main import app
from app.services.rag_answer_service import RagAnswerResult


class FakeRagAnswerService:
    def __init__(self) -> None:
        self.commands = []

    def answer(self, command):
        self.commands.append(command)
        return RagAnswerResult(
            answer='나는 이 카드 내용을 보고 이렇게 생각했어. "내 최애 음식은 떡볶이야."',
            candidate_card_ids=["villager-nami"],
            selected_card_id="villager-nami",
            used_user_card=False,
            model="embedding-search",
        )


def valid_request() -> dict:
    return {
        "question": "내가 좋아하는 음식이 뭐야?",
        "scenarioCode": "RAG_FAVORITE_FOOD",
        "targetFieldKey": "FAVORITE_FOOD",
        "targetFieldLabel": "좋아하는 음식",
        "answerMode": "WITHOUT_USER_CARD",
        "userId": 1,
        "topK": 3,
    }


def test_rag_answer_returns_embedding_search_response():
    fake_service = FakeRagAnswerService()
    app.dependency_overrides[get_rag_answer_service] = lambda: fake_service
    client = TestClient(app)

    try:
        response = client.post("/internal/rag/answer", json=valid_request())
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200
    assert response.json() == {
        "answer": '나는 이 카드 내용을 보고 이렇게 생각했어. "내 최애 음식은 떡볶이야."',
        "candidateCardIds": ["villager-nami"],
        "selectedCardId": "villager-nami",
        "usedUserCard": False,
        "model": "embedding-search",
    }
    assert len(fake_service.commands) == 1
    assert fake_service.commands[0].question == "내가 좋아하는 음식이 뭐야?"
    assert fake_service.commands[0].scenario_code == "RAG_FAVORITE_FOOD"
    assert fake_service.commands[0].target_field_label == "좋아하는 음식"
    assert fake_service.commands[0].answer_mode.value == "WITHOUT_USER_CARD"
    assert fake_service.commands[0].user_id == 1
    assert fake_service.commands[0].top_k == 3


def test_rag_answer_rejects_invalid_answer_mode():
    fake_service = FakeRagAnswerService()
    app.dependency_overrides[get_rag_answer_service] = lambda: fake_service
    client = TestClient(app)
    payload = valid_request()
    payload["answerMode"] = "INVALID"

    try:
        response = client.post("/internal/rag/answer", json=payload)
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 422


def test_rag_answer_rejects_blank_question_with_spaces():
    fake_service = FakeRagAnswerService()
    app.dependency_overrides[get_rag_answer_service] = lambda: fake_service
    client = TestClient(app)
    payload = valid_request()
    payload["question"] = "   "

    try:
        response = client.post("/internal/rag/answer", json=payload)
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 422


def test_rag_answer_uses_default_top_k():
    fake_service = FakeRagAnswerService()
    app.dependency_overrides[get_rag_answer_service] = lambda: fake_service
    client = TestClient(app)
    payload = valid_request()
    payload.pop("topK")

    try:
        response = client.post("/internal/rag/answer", json=payload)
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 200
    assert response.json()["candidateCardIds"] == ["villager-nami"]
    assert fake_service.commands[0].top_k == 3
