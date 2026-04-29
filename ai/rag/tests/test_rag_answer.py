from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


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


def test_rag_answer_returns_dummy_response():
    response = client.post("/internal/rag/answer", json=valid_request())

    assert response.status_code == 200
    assert response.json() == {
        "answer": "더미 답변입니다.",
        "candidateCardIds": ["villager-nami"],
        "selectedCardId": "villager-nami",
        "usedUserCard": False,
        "model": "dummy",
    }


def test_rag_answer_rejects_invalid_answer_mode():
    payload = valid_request()
    payload["answerMode"] = "INVALID"

    response = client.post("/internal/rag/answer", json=payload)

    assert response.status_code == 422


def test_rag_answer_rejects_blank_question_with_spaces():
    payload = valid_request()
    payload["question"] = "   "

    response = client.post("/internal/rag/answer", json=payload)

    assert response.status_code == 422


def test_rag_answer_uses_default_top_k():
    payload = valid_request()
    payload.pop("topK")

    response = client.post("/internal/rag/answer", json=payload)

    assert response.status_code == 200
    assert response.json()["candidateCardIds"] == ["villager-nami"]
