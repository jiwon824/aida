from typing import Protocol


class EmbeddingProvider(Protocol):
    model: str

    def embed(self, text: str) -> list[float]:
        ...


class GMSEmbeddingProvider:
    def __init__(self, api_key: str, base_url: str, model: str) -> None:
        if not api_key:
            raise ValueError("GMS_API_KEY is required")

        from openai import OpenAI

        self.model = model
        self._client = OpenAI(api_key=api_key, base_url=base_url)

    def embed(self, text: str) -> list[float]:
        response = self._client.embeddings.create(
            model=self.model,
            input=text,
            encoding_format="float",
        )
        return response.data[0].embedding


def to_pgvector_str(vec: list[float]) -> str:
    return "[" + ",".join(str(x) for x in vec) + "]"


def validate_embedding_dimensions(vec: list[float], expected_dimensions: int) -> None:
    if len(vec) != expected_dimensions:
        raise ValueError(
            f"Embedding dimension mismatch: expected={expected_dimensions}, actual={len(vec)}"
        )
