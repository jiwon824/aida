import pytest

from app.repositories import SearchResultCard
from app.schemas import AnswerMode
from app.services.rag_answer_service import RagAnswerCommand, RagAnswerService


class FakeSearchRepository:
    def __init__(self, cards: list[SearchResultCard]) -> None:
        self.cards = cards
        self.last_scenario_code: str | None = None
        self.last_answer_mode: str | None = None
        self.last_user_id: int | None = None
        self.last_embedding_model: str | None = None
        self.last_question_embedding: str | None = None
        self.last_top_k: int | None = None

    def search_cards(
        self,
        *,
        scenario_code: str,
        answer_mode: str,
        user_id: int,
        embedding_model: str,
        question_embedding: str,
        top_k: int,
    ) -> list[SearchResultCard]:
        self.last_scenario_code = scenario_code
        self.last_answer_mode = answer_mode
        self.last_user_id = user_id
        self.last_embedding_model = embedding_model
        self.last_question_embedding = question_embedding
        self.last_top_k = top_k
        return self.cards[:top_k]


class FakeProvider:
    model = "test-embedding-model"

    def __init__(self, vector: list[float]) -> None:
        self.vector = vector
        self.inputs: list[str] = []
        self.fail = False

    def embed(self, text: str) -> list[float]:
        self.inputs.append(text)
        if self.fail:
            raise RuntimeError("embedding failed")
        return self.vector


def command(
    *,
    answer_mode: AnswerMode = AnswerMode.WITHOUT_USER_CARD,
    top_k: int = 3,
) -> RagAnswerCommand:
    return RagAnswerCommand(
        question="좋아하는 음식이 뭐야?",
        scenario_code="RAG_FAVORITE_FOOD",
        answer_mode=answer_mode,
        user_id=1,
        top_k=top_k,
    )


def test_answer_service_returns_candidates_and_selected_card():
    repository = FakeSearchRepository(
        [
            SearchResultCard(code="villager-nami", owner_type="VILLAGER"),
            SearchResultCard(code="villager-hoho", owner_type="VILLAGER"),
        ]
    )
    provider = FakeProvider([0.1, 0.2, 0.3])
    service = RagAnswerService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
    )

    result = service.answer(command())

    assert result.answer == "선택 카드 기반 임시 답변입니다."
    assert result.candidate_card_ids == ["villager-nami", "villager-hoho"]
    assert result.selected_card_id == "villager-nami"
    assert result.used_user_card is False
    assert result.model == "embedding-search"


def test_answer_service_returns_empty_response_when_no_cards():
    repository = FakeSearchRepository([])
    provider = FakeProvider([0.1, 0.2, 0.3])
    service = RagAnswerService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
    )

    result = service.answer(command())

    assert result.answer == "검색된 카드가 없습니다."
    assert result.candidate_card_ids == []
    assert result.selected_card_id == ""
    assert result.used_user_card is False
    assert result.model == "embedding-search"


def test_answer_service_marks_used_user_card_when_selected_card_is_user_owned():
    repository = FakeSearchRepository(
        [
            SearchResultCard(code="user-1-preference", owner_type="USER"),
            SearchResultCard(code="villager-nami", owner_type="VILLAGER"),
        ]
    )
    provider = FakeProvider([0.1, 0.2, 0.3])
    service = RagAnswerService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
    )

    result = service.answer(command(answer_mode=AnswerMode.WITH_USER_CARD))

    assert result.candidate_card_ids == ["user-1-preference", "villager-nami"]
    assert result.selected_card_id == "user-1-preference"
    assert result.used_user_card is True


def test_answer_service_passes_search_filters_to_repository():
    repository = FakeSearchRepository([])
    provider = FakeProvider([0.1, 0.2, 0.3])
    service = RagAnswerService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
    )

    service.answer(command(answer_mode=AnswerMode.WITH_USER_CARD, top_k=2))

    assert provider.inputs == ["좋아하는 음식이 뭐야?"]
    assert repository.last_scenario_code == "RAG_FAVORITE_FOOD"
    assert repository.last_answer_mode == "WITH_USER_CARD"
    assert repository.last_user_id == 1
    assert repository.last_embedding_model == "test-embedding-model"
    assert repository.last_question_embedding == "[0.1,0.2,0.3]"
    assert repository.last_top_k == 2


def test_answer_service_raises_when_question_embedding_dimension_mismatches():
    repository = FakeSearchRepository([])
    provider = FakeProvider([0.1, 0.2])
    service = RagAnswerService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
    )

    with pytest.raises(ValueError):
        service.answer(command())
