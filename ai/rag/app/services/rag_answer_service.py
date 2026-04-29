from dataclasses import dataclass

from app.embeddings import (
    EmbeddingProvider,
    to_pgvector_str,
    validate_embedding_dimensions,
)
from app.repositories import RagSearchRepository
from app.schemas import AnswerMode


@dataclass(frozen=True)
class RagAnswerCommand:
    question: str
    scenario_code: str
    answer_mode: AnswerMode
    user_id: int
    top_k: int


@dataclass(frozen=True)
class RagAnswerResult:
    answer: str
    candidate_card_ids: list[str]
    selected_card_id: str
    used_user_card: bool
    model: str


class RagAnswerService:
    def __init__(
        self,
        *,
        repository: RagSearchRepository,
        provider: EmbeddingProvider,
        embedding_dimensions: int,
    ) -> None:
        self._repository = repository
        self._provider = provider
        self._embedding_dimensions = embedding_dimensions

    def answer(self, command: RagAnswerCommand) -> RagAnswerResult:
        embedding = self._provider.embed(command.question)
        validate_embedding_dimensions(embedding, self._embedding_dimensions)
        question_embedding = to_pgvector_str(embedding)

        cards = self._repository.search_cards(
            scenario_code=command.scenario_code,
            answer_mode=command.answer_mode.value,
            user_id=command.user_id,
            embedding_model=self._provider.model,
            question_embedding=question_embedding,
            top_k=command.top_k,
        )

        if not cards:
            return RagAnswerResult(
                answer="검색된 카드가 없습니다.",
                candidate_card_ids=[],
                selected_card_id="",
                used_user_card=False,
                model="embedding-search",
            )

        selected_card = cards[0]

        return RagAnswerResult(
            answer="선택 카드 기반 임시 답변입니다.",
            candidate_card_ids=[card.code for card in cards],
            selected_card_id=selected_card.code,
            used_user_card=selected_card.owner_type == "USER",
            model="embedding-search",
        )
