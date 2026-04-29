# RAG FastAPI Server

## USER Preference Embedding Rebuild

Spring에서 사용자 취향 카드를 저장한 뒤 특정 사용자 USER 카드만 embedding 갱신하려면 `sourceType`과 `userId`를 함께 전달한다.

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri "http://localhost:8001/internal/rag/embeddings/rebuild" `
  -ContentType "application/json" `
  -Body '{"scenarioCode":"RAG_FAVORITE_FOOD","sourceType":"USER_PREFERENCE","userId":1,"force":true,"limit":10}'
```

검증 규칙:

- `sourceType=USER_PREFERENCE`이면 `userId`가 필수다.
- `userId`가 있으면 `sourceType`은 반드시 `USER_PREFERENCE`여야 한다.
- `sourceType=VILLAGER_CARD` 요청에는 `userId`를 전달하지 않는다.

Spring 백엔드가 내부적으로 호출하는 RAG FastAPI 서버입니다.

## 설치

```bash
cd ai/rag
python -m pip install -r requirements.txt
```

## 환경 변수

GMS는 OpenAI-compatible API로 사용합니다. OpenAI SDK를 그대로 쓰고 `base_url`만 GMS 주소로 바꿉니다.

프로젝트 루트 `.env` 또는 셸 환경변수에 아래 값을 설정합니다.

```text
GMS_API_KEY=your-gms-key
GMS_BASE_URL=https://gms.ssafy.io/gmsapi/api.openai.com/v1
RAG_EMBEDDING_MODEL=text-embedding-3-small
RAG_EMBEDDING_DIMENSIONS=1536
RAG_DATABASE_URL=postgresql://postgres:1234@localhost:5433/aida
```

`GMS_API_KEY`는 코드와 문서에 실제 값으로 커밋하지 않습니다.

## 실행

```bash
cd ai/rag
python -m uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```

## Docker 실행

RAG 서버는 MNIST용 `ai/Dockerfile`이 아니라 `ai/rag/Dockerfile`을 사용합니다.

이미지 빌드:

```bash
cd ai/rag
docker build -t aida-rag .
```

컨테이너 실행:

```bash
docker run --rm -p 8001:8001 --env-file ../../.env aida-rag
```

Docker 컨테이너에서 PostgreSQL에 접근할 때는 `RAG_DATABASE_URL`의 host가 컨테이너 기준으로 접근 가능해야 합니다. Docker Compose 안에서는 보통 `postgres`, 로컬 PC의 DB로 붙을 때는 `host.docker.internal`을 사용합니다.

## 테스트

```bash
cd ai/rag
python -m pytest -v
```

기본 테스트는 외부 GMS API와 실제 PostgreSQL에 의존하지 않습니다. embedding provider와 repository는 fake 객체로 검증합니다.

## Health Check

```bash
curl http://localhost:8001/health
```

## RAG 답변 API 예시

Git Bash:

```bash
curl -X POST http://localhost:8001/internal/rag/answer \
  -H "Content-Type: application/json" \
  -d '{"question":"내가 좋아하는 음식이 뭐야?","scenarioCode":"RAG_FAVORITE_FOOD","targetFieldKey":"FAVORITE_FOOD","targetFieldLabel":"좋아하는 음식","answerMode":"WITHOUT_USER_CARD","userId":1,"topK":3}'
```

PowerShell:

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri "http://localhost:8001/internal/rag/answer" `
  -ContentType "application/json" `
  -Body '{"question":"내가 좋아하는 음식이 뭐야?","scenarioCode":"RAG_FAVORITE_FOOD","targetFieldKey":"FAVORITE_FOOD","targetFieldLabel":"좋아하는 음식","answerMode":"WITHOUT_USER_CARD","userId":1,"topK":3}'
```

## Embedding Rebuild API

seed로 들어간 `rag_knowledge_cards.content`를 기준으로 embedding을 생성하고 `rag_card_embeddings`에 upsert합니다.

```text
POST /internal/rag/embeddings/rebuild
```

PowerShell:

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri "http://localhost:8001/internal/rag/embeddings/rebuild" `
  -ContentType "application/json" `
  -Body '{"scenarioCode":"RAG_FAVORITE_FOOD","sourceType":"VILLAGER_CARD","force":true,"limit":100}'
```

응답 예시:

```json
{
  "processedCount": 3,
  "createdOrUpdatedCount": 3,
  "skippedCount": 0,
  "failedCount": 0,
  "embeddingModel": "text-embedding-3-small"
}
```

## Docker PostgreSQL 확인

embedding row 수 확인:

```powershell
docker exec deploy-postgres-1 psql -U postgres -d aida -c "SELECT COUNT(*) FROM rag_card_embeddings WHERE embedding_model = 'text-embedding-3-small';"
```

같은 rebuild를 다시 실행해도 `(card_id, embedding_model)` 기준 upsert가 수행되므로 row 수가 중복 증가하지 않아야 합니다.
