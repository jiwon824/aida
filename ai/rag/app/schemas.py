from enum import Enum
from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints, model_validator


NonBlankStr = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class AnswerMode(str, Enum):
    WITHOUT_USER_CARD = "WITHOUT_USER_CARD"
    WITH_USER_CARD = "WITH_USER_CARD"


class EmbeddingSourceType(str, Enum):
    USER_PREFERENCE = "USER_PREFERENCE"
    VILLAGER_CARD = "VILLAGER_CARD"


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
    sourceType: EmbeddingSourceType | None = None
    userId: int | None = Field(default=None, ge=1)
    force: bool = False
    limit: int = Field(default=100, ge=1, le=1000)

    @model_validator(mode="after")
    def validate_user_filter(self) -> "RebuildEmbeddingsRequest":
        if self.sourceType == EmbeddingSourceType.USER_PREFERENCE and self.userId is None:
            raise ValueError("userId is required for USER_PREFERENCE embeddings")

        if self.userId is not None and self.sourceType != EmbeddingSourceType.USER_PREFERENCE:
            raise ValueError("userId can only be used with USER_PREFERENCE embeddings")

        return self


class RebuildEmbeddingsResponse(BaseModel):
    processedCount: int
    createdOrUpdatedCount: int
    skippedCount: int
    failedCount: int
    embeddingModel: str
