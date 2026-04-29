# RAG FastAPI Server

Spring 백엔드가 내부적으로 호출하는 RAG 전용 FastAPI 서버입니다.

## 설치

```bash
cd ai/rag
python -m pip install -r requirements.txt
```

## 실행

```bash
cd ai/rag
python -m uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```

## 테스트

```bash
cd ai/rag
python -m pytest
```

## 수동 확인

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
