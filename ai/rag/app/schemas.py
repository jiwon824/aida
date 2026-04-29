from enum import Enum
from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints


NonBlankStr = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class AnswerMode(str, Enum):
    WITHOUT_USER_CARD = "WITHOUT_USER_CARD"
    WITH_USER_CARD = "WITH_USER_CARD"


class RagAnswerRequest(BaseModel):
    question: NonBlankStr
    scenarioCode: NonBlankStr
    targetFieldKey: NonBlankStr
    targetFieldLabel: NonBlankStr
    answerMode: AnswerMode
    userId: int = Field(..., ge=1)
    topK: int = Field(default=3, ge=1, le=10)


class RagAnswerResponse(BaseModel):
    answer: str
    candidateCardIds: list[str]
    selectedCardId: str
    usedUserCard: bool
    model: str


class RebuildEmbeddingsRequest(BaseModel):
    scenarioCode: NonBlankStr
    sourceType: NonBlankStr | None = None
    force: bool = False
    limit: int = Field(default=100, ge=1, le=1000)


class RebuildEmbeddingsResponse(BaseModel):
    processedCount: int
    createdOrUpdatedCount: int
    skippedCount: int
    failedCount: int
    embeddingModel: str
