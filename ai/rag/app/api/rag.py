from fastapi import APIRouter

from app.schemas import RagAnswerRequest, RagAnswerResponse

router = APIRouter(prefix="/internal/rag", tags=["internal-rag"])


@router.post("/answer", response_model=RagAnswerResponse)
def answer_rag_question(_: RagAnswerRequest) -> RagAnswerResponse:
    return RagAnswerResponse(
        answer="더미 답변입니다.",
        candidateCardIds=["villager-nami"],
        selectedCardId="villager-nami",
        usedUserCard=False,
        model="dummy",
    )
