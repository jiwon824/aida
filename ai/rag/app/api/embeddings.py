from fastapi import APIRouter, Depends, HTTPException

from app.config import get_settings
from app.embeddings import GMSEmbeddingProvider
from app.repositories import PostgresRagEmbeddingRepository
from app.schemas import RebuildEmbeddingsRequest, RebuildEmbeddingsResponse
from app.services.embedding_service import EmbeddingService, RebuildEmbeddingsCommand

router = APIRouter(prefix="/internal/rag", tags=["internal-rag"])


def get_embedding_service() -> EmbeddingService:
    settings = get_settings()
    try:
        repository = PostgresRagEmbeddingRepository(settings.database_url or "")
        provider = GMSEmbeddingProvider(
            api_key=settings.gms_api_key or "",
            base_url=settings.gms_base_url,
            model=settings.embedding_model,
        )
    except ValueError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return EmbeddingService(
        repository=repository,
        provider=provider,
        embedding_dimensions=settings.embedding_dimensions,
    )


@router.post("/embeddings/rebuild", response_model=RebuildEmbeddingsResponse)
def rebuild_embeddings(
    request: RebuildEmbeddingsRequest,
    service: EmbeddingService = Depends(get_embedding_service),
) -> RebuildEmbeddingsResponse:
    result = service.rebuild_embeddings(
        RebuildEmbeddingsCommand(
            scenario_code=request.scenarioCode,
            source_type=request.sourceType.value if request.sourceType else None,
            user_id=request.userId,
            force=request.force,
            limit=request.limit,
        )
    )

    return RebuildEmbeddingsResponse(
        processedCount=result.processed_count,
        createdOrUpdatedCount=result.created_or_updated_count,
        skippedCount=result.skipped_count,
        failedCount=result.failed_count,
        embeddingModel=result.embedding_model,
    )
