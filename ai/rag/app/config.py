import os
from dataclasses import dataclass
from pathlib import Path


DEFAULT_GMS_BASE_URL = "https://gms.ssafy.io/gmsapi/api.openai.com/v1"
DEFAULT_EMBEDDING_MODEL = "text-embedding-3-small"
DEFAULT_EMBEDDING_DIMENSIONS = 1536
DEFAULT_LLM_MODEL = "gpt-5-mini"
DEFAULT_LLM_TEMPERATURE = 0.0
DEFAULT_LLM_TIMEOUT_SECONDS = 30.0


def _repo_root() -> Path:
    parents = Path(__file__).resolve().parents
    if len(parents) > 3:
        return parents[3]
    if len(parents) > 1:
        return parents[1]
    return parents[0]


def _load_env_file(path: Path) -> None:
    if not path.exists():
        return

    for line in path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue

        key, value = stripped.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        os.environ.setdefault(key, value)


def load_environment() -> None:
    _load_env_file(_repo_root() / ".env")
    _load_env_file(Path(__file__).resolve().parents[1] / ".env")


@dataclass(frozen=True)
class Settings:
    gms_api_key: str | None
    gms_base_url: str
    embedding_model: str
    embedding_dimensions: int
    database_url: str | None
    llm_model: str
    llm_temperature: float
    llm_timeout_seconds: float


def get_settings() -> Settings:
    load_environment()

    return Settings(
        gms_api_key=os.getenv("GMS_API_KEY"),
        gms_base_url=os.getenv("GMS_BASE_URL", DEFAULT_GMS_BASE_URL),
        embedding_model=os.getenv("RAG_EMBEDDING_MODEL", DEFAULT_EMBEDDING_MODEL),
        embedding_dimensions=int(
            os.getenv("RAG_EMBEDDING_DIMENSIONS", str(DEFAULT_EMBEDDING_DIMENSIONS))
        ),
        database_url=os.getenv("RAG_DATABASE_URL"),
        llm_model=os.getenv("RAG_LLM_MODEL", DEFAULT_LLM_MODEL),
        llm_temperature=float(
            os.getenv("RAG_LLM_TEMPERATURE", str(DEFAULT_LLM_TEMPERATURE))
        ),
        llm_timeout_seconds=float(
            os.getenv("RAG_LLM_TIMEOUT_SECONDS", str(DEFAULT_LLM_TIMEOUT_SECONDS))
        ),
    )
