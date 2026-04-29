from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class KnowledgeCard:
    id: int
    code: str
    content: str


@dataclass(frozen=True)
class EmbeddingTargets:
    cards: list[KnowledgeCard]
    skipped_count: int


@dataclass(frozen=True)
class SearchResultCard:
    code: str
    owner_type: str
    content: str


class RagEmbeddingRepository(Protocol):
    def fetch_embedding_targets(
        self,
        *,
        scenario_code: str,
        source_type: str | None,
        user_id: int | None,
        embedding_model: str,
        force: bool,
        limit: int,
    ) -> EmbeddingTargets:
        ...

    def upsert_embedding(
        self,
        *,
        card_id: int,
        embedding_model: str,
        embedding: str,
    ) -> None:
        ...


class RagSearchRepository(Protocol):
    def search_cards(
        self,
        *,
        scenario_code: str,
        answer_mode: str,
        user_id: int,
        embedding_model: str,
        question_embedding: str,
        top_k: int,
    ) -> list[SearchResultCard]:
        ...


class PostgresRagEmbeddingRepository:
    def __init__(self, database_url: str) -> None:
        if not database_url:
            raise ValueError("RAG_DATABASE_URL is required")
        self._database_url = database_url

    def fetch_embedding_targets(
        self,
        *,
        scenario_code: str,
        source_type: str | None,
        user_id: int | None,
        embedding_model: str,
        force: bool,
        limit: int,
    ) -> EmbeddingTargets:
        import psycopg
        from psycopg.rows import dict_row

        params = {
            "scenario_code": scenario_code,
            "source_type": source_type,
            "user_id": user_id,
            "embedding_model": embedding_model,
            "force": force,
            "limit": limit,
        }

        skipped_sql = """
            SELECT COUNT(*) AS count
            FROM rag_knowledge_cards k
            JOIN rag_card_embeddings e
              ON e.card_id = k.id
              AND e.embedding_model = %(embedding_model)s
            WHERE k.is_active = TRUE
              AND k.scenario_code = %(scenario_code)s
              AND (%(source_type)s::text IS NULL OR k.source_type = %(source_type)s)
              AND (%(user_id)s::bigint IS NULL OR k.user_id = %(user_id)s)
        """

        target_sql = """
            SELECT k.id, k.code, k.content
            FROM rag_knowledge_cards k
            LEFT JOIN rag_card_embeddings e
              ON e.card_id = k.id
              AND e.embedding_model = %(embedding_model)s
            WHERE k.is_active = TRUE
              AND k.scenario_code = %(scenario_code)s
              AND (%(source_type)s::text IS NULL OR k.source_type = %(source_type)s)
              AND (%(user_id)s::bigint IS NULL OR k.user_id = %(user_id)s)
              AND (%(force)s = TRUE OR e.id IS NULL)
            ORDER BY k.id
            LIMIT %(limit)s
        """

        with psycopg.connect(self._database_url, row_factory=dict_row) as connection:
            with connection.cursor() as cursor:
                skipped_count = 0
                if not force:
                    cursor.execute(skipped_sql, params)
                    skipped_count = int(cursor.fetchone()["count"])

                cursor.execute(target_sql, params)
                rows = cursor.fetchall()

        return EmbeddingTargets(
            cards=[
                KnowledgeCard(
                    id=int(row["id"]),
                    code=str(row["code"]),
                    content=str(row["content"]),
                )
                for row in rows
            ],
            skipped_count=skipped_count,
        )

    def upsert_embedding(
        self,
        *,
        card_id: int,
        embedding_model: str,
        embedding: str,
    ) -> None:
        import psycopg

        sql = """
            INSERT INTO rag_card_embeddings (
                card_id,
                embedding_model,
                embedding,
                created_at,
                updated_at
            ) VALUES (
                %(card_id)s,
                %(embedding_model)s,
                %(embedding)s::vector,
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            )
            ON CONFLICT (card_id, embedding_model)
            DO UPDATE SET
                embedding = EXCLUDED.embedding,
                updated_at = CURRENT_TIMESTAMP
        """

        with psycopg.connect(self._database_url) as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    sql,
                    {
                        "card_id": card_id,
                        "embedding_model": embedding_model,
                        "embedding": embedding,
                    },
                )


class PostgresRagSearchRepository:
    def __init__(self, database_url: str) -> None:
        if not database_url:
            raise ValueError("RAG_DATABASE_URL is required")
        self._database_url = database_url

    def search_cards(
        self,
        *,
        scenario_code: str,
        answer_mode: str,
        user_id: int,
        embedding_model: str,
        question_embedding: str,
        top_k: int,
    ) -> list[SearchResultCard]:
        import psycopg
        from psycopg.rows import dict_row

        sql = """
            SELECT
                k.code,
                k.owner_type,
                k.content
            FROM rag_card_embeddings e
            JOIN rag_knowledge_cards k
              ON k.id = e.card_id
            WHERE k.is_active = TRUE
              AND k.scenario_code = %(scenario_code)s
              AND e.embedding_model = %(embedding_model)s
              AND (
                (
                  %(answer_mode)s::text = 'WITHOUT_USER_CARD'
                  AND k.owner_type = 'VILLAGER'
                )
                OR
                (
                  %(answer_mode)s::text = 'WITH_USER_CARD'
                  AND (
                    k.owner_type = 'VILLAGER'
                    OR (k.owner_type = 'USER' AND k.user_id = %(user_id)s::bigint)
                  )
                )
              )
            ORDER BY e.embedding <=> %(question_embedding)s::vector
            LIMIT %(top_k)s
        """

        with psycopg.connect(self._database_url, row_factory=dict_row) as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    sql,
                    {
                        "scenario_code": scenario_code,
                        "answer_mode": answer_mode,
                        "user_id": user_id,
                        "embedding_model": embedding_model,
                        "question_embedding": question_embedding,
                        "top_k": top_k,
                    },
                )
                rows = cursor.fetchall()

        return [
            SearchResultCard(
                code=str(row["code"]),
                owner_type=str(row["owner_type"]),
                content=str(row["content"]),
            )
            for row in rows
        ]
