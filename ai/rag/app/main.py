from fastapi import FastAPI

from app.api.embeddings import router as embeddings_router
from app.api.health import router as health_router
from app.api.rag import router as rag_router

app = FastAPI(title="AIDA RAG Internal API")

app.include_router(health_router)
app.include_router(rag_router)
app.include_router(embeddings_router)
