from fastapi import APIRouter, Depends, HTTPException

from app.config import get_settings
from app.embeddings import GMSEmbeddingProvider
from app.llm import LangChainAnswerProvider
from app.repositories import PostgresRagSearchRepository
from app.schemas import RagAnswerRequest, RagAnswerResponse
from app.services.rag_answer_service import RagAnswerCommand, RagAnswerService

router = APIRouter(prefix="/internal/rag", tags=["internal-rag"])


def get_rag_answer_service() -> RagAnswerService:
    settings = get_settings()
    try:
        repository = PostgresRagSearchRepository(settings.database_url or "")
        provider = GMSEmbeddingProvider(
            api_key=settings.gms_api_key or "",
            base_url=settings.gms_base_url,
            model=settings.embedding_model,
        )
        answer_provider = LangChainAnswerProvider(
            api_key=settings.gms_api_key or "",
            base_url=settings.gms_base_url,
            model=settings.llm_model,
            temperature=settings.llm_temperature,
            timeout=settings.llm_timeout_seconds,
        )
    except ValueError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return RagAnswerService(
        repository=repository,
        provider=provider,
        embedding_dimensions=settings.embedding_dimensions,
        answer_provider=answer_provider,
    )


@router.post("/answer", response_model=RagAnswerResponse)
def answer_rag_question(
    request: RagAnswerRequest,
    service: RagAnswerService = Depends(get_rag_answer_service),
) -> RagAnswerResponse:
    result = service.answer(
        RagAnswerCommand(
            question=request.question,
            scenario_code=request.scenarioCode,
            target_field_label=request.targetFieldLabel,
            answer_mode=request.answerMode,
            user_id=request.userId,
            top_k=request.topK,
        )
    )

    return RagAnswerResponse(
        answer=result.answer,
        candidateCardIds=result.candidate_card_ids,
        selectedCardId=result.selected_card_id,
        usedUserCard=result.used_user_card,
        model=result.model,
    )
