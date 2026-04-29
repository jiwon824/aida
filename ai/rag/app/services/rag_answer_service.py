import logging
from dataclasses import dataclass

from app.embeddings import (
    EmbeddingProvider,
    to_pgvector_str,
    validate_embedding_dimensions,
)
from app.llm import AnswerProvider
from app.repositories import RagSearchRepository
from app.schemas import AnswerMode


logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class RagAnswerCommand:
    question: str
    scenario_code: str
    target_field_label: str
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


def build_template_answer(content: str) -> str:
    normalized = content.strip()
    if not normalized:
        return "카드에 적힌 내용만으로는 답하기 어려울 것 같아."
    return f'나는 이 카드 내용을 보고 이렇게 생각했어. "{normalized}"'


class RagAnswerService:
    def __init__(
        self,
        *,
        repository: RagSearchRepository,
        provider: EmbeddingProvider,
        embedding_dimensions: int,
        answer_provider: AnswerProvider | None = None,
    ) -> None:
        self._repository = repository
        self._provider = provider
        self._embedding_dimensions = embedding_dimensions
        self._answer_provider = answer_provider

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
        answer = build_template_answer(selected_card.content)
        model = "embedding-search"

        if self._answer_provider is not None:
            try:
                answer = self._answer_provider.generate_answer(
                    question=command.question,
                    target_field_label=command.target_field_label,
                    selected_card_content=selected_card.content,
                )
                model = f"langchain:{self._answer_provider.model}"
            except Exception as exc:
                logger.warning(
                    "LLM answer generation failed selectedCardId=%s errorType=%s error=%s",
                    selected_card.code,
                    type(exc).__name__,
                    exc,
                )
                model = "template-fallback"

        return RagAnswerResult(
            answer=answer,
            candidate_card_ids=[card.code for card in cards],
            selected_card_id=selected_card.code,
            used_user_card=selected_card.owner_type == "USER",
            model=model,
        )
