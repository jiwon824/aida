from enum import Enum

from pydantic import BaseModel, Field


class AnswerMode(str, Enum):
    WITHOUT_USER_CARD = "WITHOUT_USER_CARD"
    WITH_USER_CARD = "WITH_USER_CARD"


class RagAnswerRequest(BaseModel):
    question: str = Field(..., min_length=1)
    scenarioCode: str = Field(..., min_length=1)
    targetFieldKey: str = Field(..., min_length=1)
    targetFieldLabel: str = Field(..., min_length=1)
    answerMode: AnswerMode
    userId: int = Field(..., ge=1)
    topK: int = Field(default=3, ge=1, le=10)


class RagAnswerResponse(BaseModel):
    answer: str
    candidateCardIds: list[str]
    selectedCardId: str
    usedUserCard: bool
    model: str
