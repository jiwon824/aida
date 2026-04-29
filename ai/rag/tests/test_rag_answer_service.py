import pytest

from app.repositories import SearchResultCard
from app.schemas import AnswerMode
from app.services.rag_answer_service import (
    RagAnswerCommand,
    RagAnswerService,
    build_template_answer,
)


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


class FakeAnswerProvider:
    model = "test-llm"

    def __init__(self, answer: str) -> None:
        self.answer = answer
        self.last_question: str | None = None
        self.last_target_field_label: str | None = None
        self.last_selected_card_content: str | None = None

    def generate_answer(
        self,
        *,
        question: str,
        target_field_label: str,
        selected_card_content: str,
    ) -> str:
        self.last_question = question
        self.last_target_field_label = target_field_label
        self.last_selected_card_content = selected_card_content
        return self.answer


class FailingAnswerProvider:
    model = "test-llm"

    def generate_answer(self, **kwargs) -> str:
        raise RuntimeError("LLM failed")


def command(
    *,
    answer_mode: AnswerMode = AnswerMode.WITHOUT_USER_CARD,
    top_k: int = 3,
) -> RagAnswerCommand:
    return RagAnswerCommand(
        question="좋아하는 음식이 뭐야?",
        scenario_code="RAG_FAVORITE_FOOD",
        target_field_label="좋아하는 음식",
        answer_mode=answer_mode,
        user_id=1,
        top_k=top_k,
    )


def test_build_template_answer_uses_selected_card_content():
    answer = build_template_answer("내 최애 음식은 떡볶이야.")

    assert answer == '나는 이 카드 내용을 보고 이렇게 생각했어. "내 최애 음식은 떡볶이야."'


def test_build_template_answer_handles_blank_content():
    answer = build_template_answer("   ")

    assert answer == "카드에 적힌 내용만으로는 답하기 어려울 것 같아."


def test_answer_service_returns_candidates_and_selected_card():
    repository = FakeSearchRepository(
        [
            SearchResultCard(
                code="villager-nami",
                owner_type="VILLAGER",
                content="내 최애 음식은 떡볶이야.",
            ),
            SearchResultCard(
                code="villager-hoho",
                owner_type="VILLAGER",
                content="내가 제일 좋아하는 음식은 돈까스야.",
            ),
        ]
    )
    provider = FakeProvider([0.1, 0.2, 0.3])
    service = RagAnswerService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
    )

    result = service.answer(command())

    assert result.answer == '나는 이 카드 내용을 보고 이렇게 생각했어. "내 최애 음식은 떡볶이야."'
    assert result.candidate_card_ids == ["villager-nami", "villager-hoho"]
    assert result.selected_card_id == "villager-nami"
    assert result.used_user_card is False
    assert result.model == "embedding-search"


def test_answer_service_uses_llm_answer_without_changing_selected_card():
    repository = FakeSearchRepository(
        [
            SearchResultCard(
                code="villager-nami",
                owner_type="VILLAGER",
                content="내 최애 음식은 떡볶이야.",
            ),
            SearchResultCard(
                code="villager-hoho",
                owner_type="VILLAGER",
                content="내가 제일 좋아하는 음식은 돈까스야.",
            ),
        ]
    )
    provider = FakeProvider([0.1, 0.2, 0.3])
    answer_provider = FakeAnswerProvider("떡볶이를 좋아하는 것 같아.")
    service = RagAnswerService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
        answer_provider=answer_provider,
    )

    result = service.answer(command())

    assert result.answer == "떡볶이를 좋아하는 것 같아."
    assert result.candidate_card_ids == ["villager-nami", "villager-hoho"]
    assert result.selected_card_id == "villager-nami"
    assert result.model == "langchain:test-llm"
    assert answer_provider.last_question == "좋아하는 음식이 뭐야?"
    assert answer_provider.last_target_field_label == "좋아하는 음식"
    assert answer_provider.last_selected_card_content == "내 최애 음식은 떡볶이야."


def test_answer_service_falls_back_to_template_when_llm_fails():
    repository = FakeSearchRepository(
        [
            SearchResultCard(
                code="villager-nami",
                owner_type="VILLAGER",
                content="내 최애 음식은 떡볶이야.",
            )
        ]
    )
    provider = FakeProvider([0.1, 0.2, 0.3])
    service = RagAnswerService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
        answer_provider=FailingAnswerProvider(),
    )

    result = service.answer(command())

    assert result.answer == build_template_answer("내 최애 음식은 떡볶이야.")
    assert result.selected_card_id == "villager-nami"
    assert result.model == "template-fallback"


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
            SearchResultCard(
                code="user-1-preference",
                owner_type="USER",
                content="내가 좋아하는 음식은 김밥이야.",
            ),
            SearchResultCard(
                code="villager-nami",
                owner_type="VILLAGER",
                content="내 최애 음식은 떡볶이야.",
            ),
        ]
    )
    provider = FakeProvider([0.1, 0.2, 0.3])
    service = RagAnswerService(
        repository=repository,
        provider=provider,
        embedding_dimensions=3,
    )

    result = service.answer(command(answer_mode=AnswerMode.WITH_USER_CARD))

    assert result.answer == '나는 이 카드 내용을 보고 이렇게 생각했어. "내가 좋아하는 음식은 김밥이야."'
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
