# AIDA 프로젝트 — 페이지별 개념 정리

**발표 대상**: 초등학교 고학년 (4~6학년)
**핵심 메시지**: "AI는 틀릴 수 있다 → 왜 틀렸는지 이해 → 내가 고칠 수 있다"
**목적**: 각 페이지가 어떤 ML 개념을 다루는지, 실습을 통해 무엇을 체험할 수 있는지 정리

---

## 시스템 아키텍처 한눈에

```
Browser (React 19 + TF.js)
    │
    │  세션 쿠키 + X-CSRF-TOKEN
    │  credentials: 'include'
    │
    ▼
Spring Boot 3.5 / Java 21  (PostgreSQL + pgvector, Redis Session, S3, Flyway)
  ├─ /api/auth/**            세션 기반 로그인 + CSRF 토큰 발급
  ├─ /api/mnist/**           이미지 업로드(S3) / 개인 가중치 / 학습 상태
  ├─ /api/pet/**             세션 발급 / MobileNet 임베딩 산출 / 고정 테스트셋
  ├─ /api/rag/**             사용자 개인정보 카드 저장 → FastAPI 호출
  ├─ /api/learning-scenarios 시나리오 진행 상태
  └─ /api/characters         NPC 메타데이터
                              │
                              │  내부 통신
                              ▼
                    FastAPI (ai/rag)
                      ├─ /api/embeddings   임베딩 생성 (pgvector 포맷)
                      └─ /api/rag/answer   pgvector 검색 + LLM 답변
```

---

## 페이지별 개념 요약

| 페이지 / 모듈                        | 사용자 경험                                                                      | 핵심 ML 개념                                      | 기술적 구현                                                                                                                                                                                                                                                                                                                                                                  | 데이터 처리 관점                                                                                                   |
| ------------------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 🧠 **MNIST 학습** `/mnist`, `/story/mnist` | 0~9를 그려 AI 재학습. 샘플이 쌓일수록 내 글씨를 점점 잘 알아봄                   | Transfer Learning, Catastrophic Forgetting 방지, Data Augmentation | 약한 사전학습 모델(500장, AI팀 Keras)의 Conv 레이어 동결, Dense Head만 브라우저에서 재학습 (TF.js). 샘플은 S3 + PostgreSQL에 누적. 매 학습마다 Dense를 **base 가중치로 리셋**한 뒤 stratified 80:20 분할 → 학습용 80%를 **30× 증강** → (스토리 모드에서는) MNIST 공식 학습셋 2,000장 추가 → `Adam(lr=0.00075)`, batch 32, 최대 12 에폭, **early stopping(patience=2, min 4)**. 가중치는 `/api/mnist/personal-weights`에 저장 | **데이터 누적 + 증강** — 사용자 30장(숫자별 3장) → 30× 증강 → MNIST 2k 보충                                       |
| 🐾 **이미지 분류 학습** `/story/pet` | 사진을 직접 보고 고양이/강아지 라벨링 → 1차 결과 확인 → 더 다양한 사진으로 2차 학습 → 결과 비교 | Data Bias, Transfer Learning, Generalization      | **브라우저에서 분류기 학습**, 임베딩은 백엔드 MobileNet이 산출해 응답에 포함. 1차 라벨링: 의도적 편향 사진(검은 고양이/흰 강아지 위주). 2차 라벨링: 다양한 색·형태 추가. 서버는 라운드마다 `flip_lr`, `rotate_p15`, `rotate_m15` 증강 임베딩까지 같이 내려보냄. 정답 평가는 백엔드 고정 테스트셋(fixedTestSetId)으로 통일                                                                  | **데이터 편향(Bias)** — 사용자가 직접 라벨링한 1차 편향 결과 → 2차 다양성 추가로 일반화 향상 체감                  |
| 🏢 **RAG 마을 사무소** `/story/rag`  | 마을 사무소에 저장된 개인정보 카드(주민/소문/없음)를 바탕으로 AI에게 질문 → 카드 품질에 따라 답이 달라짐 | RAG, Retrieval, Hallucination                     | Spring `/rag/user-card`에 사용자 개인정보 카드 저장 → 저장 이벤트로 FastAPI 재임베딩 트리거. 질의 시 `/rag/answer`가 FastAPI(`AnswerMode=WITH_USER_CARD / WITHOUT_USER_CARD`)에 위임, pgvector 유사도 검색 → 검색 결과를 LLM에 컨텍스트로 전달 → 출처 카드까지 응답에 포함                                                                                                              | **검색 기반 생성(RAG)** — LLM이 파라미터 기억이 아닌 마을 사무소의 저장 카드를 참고. 카드 품질 = 답변 품질                       |
| 🎭 **스토리 래퍼** `/story/intro`, `/story/pet`, `/story/mnist`, `/story/rag`, `/story/ending` | 챕터별 대사·선택·미니게임으로 세 모듈을 하나의 서사로 연결 | —                                                  | `features/story/` 안에 intro/pet/mnist/rag/ending 폴더로 분할. `storyScenario.ts`, `storyProgress.ts`, `storySceneRegistry.ts`로 진행 상태 관리. TTS 지원(`useStoryTTS`). 백엔드 `/api/learning-scenarios`로 진척도 동기화                                                                                                                                            | **체험을 서사에 묶기** — 학습 모듈을 "이 마을에서 왜 필요한가"의 맥락에 끼워 넣음                                  |

---

## 핵심 개념 비교

### Feature Extractor vs Classifier Head

```
[사전학습 Feature Extractor]  ← 동결, 학습 안 함
         ↓ 특징 벡터
[Classifier Head]             ← 사용자 데이터로 재학습
         ↓
     예측 결과
```

|                   | MNIST                  | Pet                                                  |
| ----------------- | ---------------------- | ---------------------------------------------------- |
| Feature Extractor | Conv2D (MNIST CNN)     | MobileNet (백엔드에서 임베딩 산출 후 전달)           |
| 동결 위치         | 브라우저 모델 내 Conv  | 서버에 위치 — 클라이언트는 임베딩 벡터만 수신        |
| 출력 벡터 차원    | Flatten (~3136차원)    | 백엔드 응답 `vectorDim`                              |
| Classifier Head   | Dense(128) → Dense(10) | 브라우저에서 학습되는 분류기                         |
| 배경 의존성       | 없음 (흰 배경 고정)    | 있음 (편향 학습의 원인)                              |

---

### 데이터 편향 (Data Bias) — Pet 핵심 이슈

```
1차 라벨링 (의도적 편향 데이터셋):
  고양이: 검은색 위주
  강아지: 흰색 위주
          ↓
모델이 학습한 것: "검은색 = 고양이, 흰색 = 강아지"
          ↓
고정 테스트셋(round1_test)으로 평가
          ↓
회색 고양이·얼룩 고양이·다양한 강아지에서 오답 다수 (색상 편향)

2차 라벨링: 다양한 색·형태 추가
          ↓
round2 학습 시 1차 데이터에 가중치 재샘플링(`petRound2Corpus.ts`) +
서버 증강(flip_lr / rotate_±15°) 임베딩까지 활용
          ↓
일반화 성능 향상 → 색이 아닌 형태·질감으로 학습
```

---

### 데이터 증강 (Data Augmentation) — MNIST

| 원본  | 변형 종류                                                                                                                  | 결과               |
| ----- | -------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| 1장   | 원본 ×1, 8방향 이동 ×거리(D=2,3) = 16, 회전 ±5°/±10°/±15° = 6, 줌(24/26/30/32) = 4, 두께(dilation/erosion) = 2, 중앙정렬 = 1 | **30장**으로 확장  |

스트라티파이드 80% 학습용 24장(숫자별 약 2~3장)을 30배 증강해 720장.
스토리 모드에서는 여기에 MNIST 공식 학습셋 2,000장을 더해 **약 2,720장**으로 학습한다.

| 기법      | 구현 (TF.js)                                                |
| --------- | ----------------------------------------------------------- |
| 이동      | `pad + slice` (D=2/3, 8방향)                                |
| 회전      | `tf.image.rotateWithOffset` (±5°, ±10°, ±15°)               |
| 줌        | `tf.image.resizeBilinear` (24/26 → padding, 30/32 → crop)   |
| 선 두께   | `tf.maxPool` 3×3 (dilation / 반전 erosion)                  |
| 중앙정렬  | 무게중심 계산 후 (14,14)로 이동                             |

**한계 인식**: 증강은 *원본 1장의 변형*이라 새로운 사람의 글씨 패턴을 만들지 못한다.
스토리 모드에서 MNIST 2k를 합쳐주는 이유가 여기에 있다 — 사람 일반의 다양성 흡수.

---

### MNIST 재학습 흐름 (현재 코드 기준)

```
페이지 진입
    ↓
모델 로드 (Conv 동결, base Dense 메모리 보관)
    ↓
서버에서 누적 이미지 + 개인 가중치 자동 복원 (/api/mnist/images, /api/mnist/personal-weights)
    ↓
손글씨 수집 (숫자별 3장 × 10 = 30장)
이미지 → Blob → multipart 업로드 → S3 보관, DB는 메타데이터 + presigned URL
    ↓
[재학습 시작]
   1. Dense를 base 가중치로 리셋 ← Catastrophic Forgetting 방지
   2. 누적된 전체 샘플 stratified 80:20 split
   3. 학습용 80%를 30×로 증강
   4. (옵션) MNIST 공식 학습셋 2,000장 추가 로드 — train_data_2k.json
      • /story/mnist : includeExternalSamples=true  (시연 안정성)
      • /mnist       : includeExternalSamples=false (순수 사용자 학습 기록)
   5. Adam(lr=0.00075), batch 32, 최대 12 에폭
      • Early stopping: 4 에폭 이후부터 loss 2회 연속 미개선 시 종료
   6. valAccuracy = 사용자 20% held-out
   7. testAccuracy = MNIST 공식 1,000장
   8. 통합 점수 결정:
        samples ≥ 150장 → harmonic(valAccuracy, testAccuracy)
        samples < 150장 → testAccuracy 단독
   9. /mnist 페이지에서만 best 갱신 시 personal-weights 저장
      /story/mnist는 외부 데이터로 부풀려진 점수라 best로 기록하지 않음
        ↓
[선택] 추가 수집 → 재학습 (위 1~9 반복)
```

**현재 하이퍼파라미터 / 평가**

| 항목                  | 값                                                       | 비고                                                |
| --------------------- | -------------------------------------------------------- | --------------------------------------------------- |
| 숫자별 수집           | 3장 (총 30장)                                            | 사용자 부담 완화                                    |
| 증강 배수             | **30×**                                                  | 원본 + 8방향×2거리 + 회전 6종 + 줌 4종 + 두께 2 + 중앙정렬 |
| MNIST 학습셋 보충     | **2,000장** (숫자별 200, seed=42)                        | 스토리 모드 전용                                    |
| 에폭                  | **12** (early stopping 가능)                             | 태블릿 발열·과적합 완화                             |
| 학습률                | **0.00075**                                              | batch 32에 맞춰 sqrt(2) 비례 상향                   |
| 옵티마이저            | Adam                                                     |                                                     |
| 배치 크기             | **32**                                                   | 태블릿 호환                                         |
| 손실 함수             | categoricalCrossentropy                                  | one-hot 라벨                                        |
| 데이터 분할           | 80% 학습 / 20% val                                       | digit별 stratified                                  |
| 평가                  | valAccuracy + testAccuracy                               | 둘 다 측정                                          |
| 통합 점수 게이트      | **150장 이상 = 조화 평균 / 미만 = testAccuracy 단독**    | val 표본 신뢰성 게이트                              |
| best 저장 조건        | `persistPersonalWeights && accuracy > previousBest`      | /mnist 단독 학습 페이지에서만 true                  |
| 실측 testAccuracy     | 약 88~94% (스토리 모드)                                  | MNIST 보충 전 70~80% → 보충 후 안정                 |

**튜토리얼 완료 판단**

서버 `MnistTrainingState.trained` (개인 가중치 존재 여부 derived). localStorage 플래그가 아니라 서버 신호이므로 디바이스 간 동기화된다.

**왜 "누적 + base 리셋"인가**

이전 구조(이어서 학습)에서는 마지막 학습 데이터가 전체 가중치를 덮어쓰는 **Catastrophic Forgetting**이 발생했다. 예: 1차 0~9 학습 → 2차 6,7,9만 학습 시 0~5, 8의 분류 능력 소실. base Dense로 리셋 후 전체 누적 샘플 재학습하면 망각이 없다.

**평가 관점**

- **두 점수 모두 측정**:
  - `valAccuracy` — 사용자 80:20 held-out *내 글씨 정확도* (ID)
  - `testAccuracy` — MNIST 공식 1,000장 *일반 정확도* (OOD)
- **150장 게이트**로 작은 val 표본의 변동성 폭주를 피한다.
- **스토리 모드는 MNIST 보충으로 시연 안정성** 확보 (학생이 30장만 그려도 88~94% 도달).
- **/mnist 단독 페이지는 외부 데이터 미포함** — 사용자 데이터만의 marginal 효과를 보존, best 정확도 갱신을 진짜 학습 기록으로 사용.

---

### MNIST 교육 흐름 — 9단계 스토리텔링

`STAGE_ORDER`(`features/mnist/types.ts`)에 정의된 단계:

```
1. baseline-test     멍청이 테스트     → AI가 내 글씨를 틀린다
2. collect-round1    데이터 수집       → 0~9 각 3장씩
3. train-round1      1차 재학습        → 30 증강으로 학습
4. retest-round1     1차 재테스트      → 살짝 똑똑해짐
5. insight-round2    더 똑똑해지려면? → 데이터를 더 가르치자
6. collect-round2    추가 수집
7. train-round2      2차 재학습
8. retest-round2     2차 재테스트
9. final-compare     최종 결과 비교    → 점진적 향상 체감
```

**도전 모드(`CHALLENGE_STAGE_ORDER`)**: collect-round2 → train-round2 → challenge-result.
스토리 튜토리얼 완료 후 추가 수집을 통해 best 정확도를 갱신하는 단축 흐름.

**아이들이 배우는 것**

- AI가 처음부터 모든 걸 잘 아는 게 아님 (전지전능 환상 깨기)
- "AI는 학습한 만큼만 안다"
- 내가 데이터를 주면 AI를 가르칠 수 있다
- "데이터가 많을수록 AI는 똑똑해진다"
- "아무리 많이 가르쳐도 100%는 어렵다" (불완전성)

#### "AI도 틀릴 수 있다"를 체감하는 4개 순간

| 순간                              | 메시지                                 |
| --------------------------------- | -------------------------------------- |
| baseline-test 첫 예측 실패        | "AI는 모르면 틀린다"                   |
| retest 후에도 100% 아님           | "AI는 본질적으로 완벽할 수 없다"       |
| MNIST 표본 vs 내 글씨가 다름 인식 | "AI는 본 데이터로만 판단한다"          |
| 추가 학습 후 점수가 천장에 도달   | "더 줘도 한계가 있다 — 다양성이 중요"  |

---

### MNIST 서버 연동 (백엔드 API)

#### 인증
세션 쿠키 + CSRF 토큰. 클라이언트는 `credentials: 'include'`와 변경 요청 시 `X-CSRF-TOKEN`을 자동 부착하는 공통 래퍼(`api/client.ts`)를 사용한다.

#### 엔드포인트 (`MnistImageController`, `MnistPersonalWeightsController`, `MnistTrainingStateController`)

```
이미지 업로드:   POST   /api/mnist/images?label=N        multipart/form-data → S3 + DB
이미지 조회:    GET    /api/mnist/images?page=&size=    presigned URL 응답
이미지 삭제:    DELETE /api/mnist/images/{id}          soft delete
가중치 저장:    POST   /api/mnist/personal-weights      { weightsJson, bestAccuracy }
가중치 복원:    GET    /api/mnist/personal-weights      exists 체크 후 setDenseWeights
학습 상태:      GET    /api/mnist/training-state        trained, imageCount, bestAccuracy
학습 초기화:    DELETE /api/mnist/training-state        이미지·가중치 일괄 정리
```

#### 인프라 제약 사항
Dense 가중치 JSON ≈ 수 MB. nginx `client_max_body_size`, Spring multipart 한도를 운영 시 10MB 이상으로 상향한다.

---

### Pet — 2라운드 라벨링 흐름

`features/pet/utils/petFlow.ts`의 `PetFlowStage`:

```
intro → labeling-1 → training-1 → reflect-1 → labeling-2 → training-2 → reflect-2
```

**흐름**

1. `POST /api/pet/sessions/start` — 세션 발급 (`sessionId`, `displayOrder`, `fixedTestSetId`, `fixedTestSetToken`)
2. `labeling-1`: 사용자가 1차 사진 묶음을 직접 분류 (의도적 편향 데이터셋)
3. `POST /api/pet/sessions/{id}/rounds/round1/embeddings` — 라벨링 결과 전송 → 백엔드 MobileNet이 임베딩 산출
   응답: `trainSamples[{ sourceImageId, displayImageId, label, augmentType, embedding, vectorDim }]`
   `augmentType ∈ { none, flip_lr, rotate_p15, rotate_m15 }` — 서버에서 증강된 임베딩도 함께 내려옴
4. 브라우저에서 임베딩 기반 분류기를 학습
5. `POST /api/pet/sessions/{id}/rounds/round1_test/test-embeddings` — 고정 테스트셋 임베딩 수신 → 평가
6. `reflect-1`에서 흔들린 사진(편향에 의한 오답) 확인
7. `labeling-2`: 다양한 색·형태 사진 추가 라벨링 → `round2` 임베딩 수신, `petRound2Corpus.ts`로 1차 데이터에 가중 재샘플링
8. `train2 / reflect-2` — 1차 vs 2차 성능 비교

**핵심 설계 포인트**

- **임베딩만 서버로부터, 분류기는 브라우저** — MobileNet을 클라이언트에서 띄우는 비용을 회피하고 모델 일관성을 보장
- **고정 테스트셋(`fixedTestSetId`)** — 라운드 사이 점수 비교를 공정하게
- **서버 측 증강** — `augmentType`별 임베딩으로 데이터 다양성 보강 (브라우저 부담 ↓)
- **사용자가 직접 라벨링** — "내가 가르친 편향이 AI를 망친다"를 체감

---

### RAG 마을 사무소 — "AI가 틀리는 경험" 설계

`features/rag/utils/ragMissionFlow.ts`의 상태 머신:

```
intro
  ↓
card-select          (어떤 카드를 참고하게 할까?)
  ↓
story-opening
  ↓
source-card-added → card-feedback   (resident / rumor / empty 중 선택)
  ↓
                    ├─ resident: scanPhase=searching-db → done → evidence → reward → quiz → done
                    ├─ rumor:    틀린 정보를 자신있게 답함 → reward로 직행 (실패 학습)
                    └─ empty:    카드 없음 → Hallucination 답변 → reward
```

**카드 타입별 메시지**

| 카드 종류             | 결과                                            | 배움                                              |
| --------------------- | ----------------------------------------------- | ------------------------------------------------- |
| `resident` (주민 카드) | 검색 → 정확한 답변 + 증거 카드                  | "출처가 분명하면 AI도 정확하다"                   |
| `rumor` (소문 카드)    | 잘못된 정보를 자신있게 답변                     | "재료(=카드)가 틀리면 AI도 틀린다"                |
| `empty` (카드 없음)    | Hallucination — 그럴듯하게 지어냄               | "AI는 모르면 지어낼 수 있다"                      |

| RAG 용어      | 마을 사무소 용어   | 설명                                |
| ------------- | ------------------ | ----------------------------------- |
| RAG           | 기록을 찾아 답하는 AI | 기억이 아닌 저장된 자료를 찾아 답함 |
| Retrieval     | 민원 기록 찾기     | 질문과 관련된 카드 검색             |
| Document      | 개인정보 카드      | 주민/사용자가 만든 정보 카드        |
| Hallucination | AI가 지어낸 답     | 카드 없이 답할 때 발생              |
| Embedding     | 카드 색인          | 카드를 숫자로 바꿔 검색 가능하게 함 |

---

### RAG 기술 구성

```
Browser
  │  GET/POST /api/rag/user-card        사용자 개인정보 카드 저장/조회
  │  POST     /api/rag/answer            { question, answerMode }
  ▼
Spring (RagUserCardController, RagAnswerController, RagFastApiClient)
  │  사용자 개인정보 카드 저장 후 RagUserCardSavedEventListener 가
  │  재임베딩 트리거 → FastAPI /api/embeddings
  ▼
FastAPI (ai/rag/app/main.py)
  ├─ /api/embeddings                  EmbeddingProvider → pgvector 포맷
  └─ /api/rag/answer
       └─ RagAnswerService
            ├─ RagSearchRepository    pgvector 코사인 유사도 검색
            └─ AnswerProvider (LLM)   검색 결과를 컨텍스트로 답변 생성
```

**Spring 측 데이터 모델**

- `RagUserPreferenceCard` — favoriteColor, favoriteFood, yesterdayFood (질문 컨텍스트용 사용자 개인정보 카드)
- `RagKnowledgeCard` — 텍스트·소유자(주민) 메타데이터, ownerType/ownerName/title
- `RagVillagerCard` — 사전 정의된 NPC 카드 (`RagVillagerEmbeddingBootstrap`이 시작 시 시드)

**AnswerMode 분기**

- `WITH_USER_CARD` — 사용자 개인정보 카드까지 컨텍스트로 사용 (개인화 답변)
- `WITHOUT_USER_CARD` — 주민 카드만 (객관 답변)

**중요**

- 유사도(cosine)는 "관련 카드가 있냐"이지 "카드 내용이 사실이냐"가 아님
- 사실 검증은 RAG 범위 밖 → 카드 품질이 전적으로 답변 품질을 결정

---

## 스토리 모드 — 모든 모듈을 잇는 서사 래퍼

`features/story/` 아래에서 5개 챕터를 관리한다:

```
features/story/
├─ shared/         공통 프레임, 대화창, 캐릭터 슬롯, TTS 훅
├─ intro/          오프닝 — 마을 도착, 캐릭터 소개
├─ pet/            "AI 가게" 챕터 → Pet 모듈로 진입
├─ mnist/          "글씨 인식 AI" 챕터 → MNIST 모듈로 진입
├─ rag/            "마을 사무소" 챕터 → RAG 모듈로 진입
└─ ending/         엔딩 — 마을의 변화 회수
```

**핵심 유틸**

- `storyScenario.ts` / `storySceneRegistry.ts` — 챕터별 시나리오 등록과 라우팅
- `storyProgress.ts` — 진행 상태와 다음 진입점 계산
- `storyAdvanceInput.ts` / `useAdvanceOnSpace.ts` — 공백/탭/터치로 다음 대사
- `storySkipNavigation.ts` / `StorySkipButton.tsx` — 스킵 버튼 (최근 추가)
- `useStoryTTS` — 대사 음성 합성
- 서버: `LearningScenarioController` — 시나리오 단위 진척도 동기화

**왜 스토리로 감쌌나**

학습 모듈 자체는 추상적인 체험이라 "왜 이걸 해야 하지?"가 약하다. 스토리는 "이 마을의 문제를 해결하려면 이 AI가 필요하다"는 동기를 만들어 모듈을 자연스럽게 연결한다. `/mnist`, `/pet`, `/rag` 단독 경로도 살아 있어 시연 시 모듈만 따로 실행할 수 있다.

---

## 전체 데이터 처리 흐름

```
데이터 수집 → 라벨링 → 편향 확인 → 특징 추출 → 증강 → 학습 → 추론
     ↑          ↑          ↑           ↑          ↑       ↑       ↑
  손글씨/카드  Pet       Pet 편향    MobileNet  MNIST   브라우저  손글씨/사진/질문
  S3 업로드   직접 라벨링            (서버)     6종     TF.js     인식
              개인정보 카드                     변형
```

---

## Repository 패턴 — 저장소 추상화 (MNIST)

AI 로직과 데이터 저장 로직을 분리한 구조. 학습 코드는 저장 방식을 모른다.

```
features/mnist/storage/
├─ mnistStorage.ts             공통 인터페이스
├─ mnistSampleDb.ts            (테스트/개발용) IndexedDB
├─ localStorageMnistStorage.ts (개발 가벼운 캐시)
├─ memoryMnistStorage.ts       단위 테스트
api/mnist.ts                   실제 운영용 HTTP 구현
```

**장점**

- **저장 방식 교체의 영향 범위 최소화**: 학습 코드는 그대로
- **테스트 용이**: 메모리 구현으로 의존성 없이 테스트
- **개발/운영 분리**: 로컬 개발은 localStorage / memory, 운영은 서버 API

---

## 저장 포맷 — 서버 계약과 일치

### 데이터 흐름

```
[저장]
캔버스 → toDataURL → Blob → multipart/form-data → POST /api/mnist/images → S3

[불러오기]
GET /api/mnist/images → presigned URL → <Image> → canvas → 텐서 (1,28,28,1)
```

### 이미지 형태 정리

| 형태               | 예시                                                | 사용 시점                                    |
| ------------------ | --------------------------------------------------- | -------------------------------------------- |
| base64 (data URL)  | `data:image/png;base64,iVBO...`                     | 브라우저 내부 표시, 업로드 직전 변환 단계    |
| Blob (바이너리)    | `Blob { size, type }`                               | 서버로 multipart 업로드                      |
| presigned URL      | `https://bucket.s3...?X-Amz-Signature=...`          | 서버에서 받아 표시/텐서 변환                 |

### 서버 API 계약

```
POST   /api/mnist/images?label=N      multipart, image=Blob → { imageId, label, uploadStatus, createdAt }
GET    /api/mnist/images?page=&size=  → { items: [...], page, size, hasNext }
DELETE /api/mnist/images/{id}         → { imageId, deleted } (soft delete)
GET    /api/mnist/personal-weights    → { exists, weightsJson, bestAccuracy, updatedAt }
POST   /api/mnist/personal-weights    { weightsJson, bestAccuracy }
GET    /api/mnist/training-state      → { trained, imageCount, bestAccuracy, lastTrainedAt }
DELETE /api/mnist/training-state      → { deletedImageCount, deletedWeight }
```

---

## 백엔드 / AI 인프라 요약

### Backend (`backend/`)

| 항목         | 내용                                                                |
| ------------ | ------------------------------------------------------------------- |
| 스택         | Spring Boot 3.5.13 / Java 21                                        |
| DB           | PostgreSQL + pgvector (RAG 임베딩), Flyway 마이그레이션             |
| 세션         | Redis 기반 Spring Session                                           |
| 인증         | 세션 쿠키 + CSRF 토큰 (OAuth 미사용), 로그인 시 `changeSessionId()` |
| 객체 저장소  | S3 (MNIST 이미지), presigned URL 발급                               |
| 모니터링     | Prometheus                                                          |

도메인 구조 (`backend/src/main/java/com/ssafy/aida/domain/`):

```
auth/             AuthController — 세션 로그인/회원가입/CSRF
user/             프로필
mnist/            이미지(S3) + 개인 가중치 + 학습 상태
pet/              세션 발급 + 라운드 임베딩(MobileNet) + 고정 테스트셋
rag/              사용자 개인정보 카드 + FastAPI 프록시 + Villager 시드
learningscenario/ 시나리오 진행 상태 (스토리 동기화)
character/        NPC 메타데이터
```

### AI 모듈 (`ai/`)

```
ai/
├─ mnist/model/
│   ├─ train_mnist.py            500장으로 의도적으로 약하게 학습
│   ├─ make_train_data_2k.py     숫자별 200장(총 2,000장) 추출 → frontend/public/models/mnist-model/train_data_2k.json
│   └─ make_test_data.py         공식 테스트셋 1,000장 생성
├─ pet/                          (학습 스크립트 없음 — 임베딩 모델은 백엔드에서 서비스)
└─ rag/                          FastAPI — pgvector + LLM 답변
    ├─ app/main.py               FastAPI 엔트리 ("AIDA RAG Internal API")
    ├─ app/api/{health,rag,embeddings}.py
    ├─ app/services/rag_answer_service.py
    ├─ app/services/embedding_service.py
    ├─ app/embeddings.py         EmbeddingProvider
    ├─ app/llm.py                AnswerProvider
    └─ app/repositories.py       RagSearchRepository (pgvector 검색)
```

---

## 브라우저 실행 가능한 이유

| 구성 요소           | 기술                                          | 비고                                                |
| ------------------- | --------------------------------------------- | --------------------------------------------------- |
| MNIST 추론·학습     | TensorFlow.js (WebGL 가속)                    | Dense Head만 학습, Conv 동결                        |
| Pet 분류기          | TensorFlow.js                                 | 임베딩은 서버, 분류만 브라우저                      |
| Feature Extractor   | MNIST: Conv2D / Pet: 서버 MobileNet           | MNIST 모델은 최초 1회 다운로드 후 캐시              |
| 학습 데이터 저장    | S3 + PostgreSQL                               | presigned URL로 안전한 조회                         |
| 개인 가중치 저장    | PostgreSQL (`MnistPersonalWeights`)           | 디바이스 간 동기화                                  |
| RAG 유사도 검색     | pgvector (PostgreSQL)                         | FastAPI 서버에서 처리                               |
| RAG LLM 호출        | FastAPI + OpenAI                              | API Key 보호 + 토큰 사용량 통제 목적                |

---

## 아이들이 AI 실패를 경험하는 순간

| 플랫폼                | 실패 경험                                                                       | 실패 이유                                                                   | 배움                                       |
| --------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------ |
| ✏️ **MNIST**          | 기본 모델이 내 글씨를 틀리게 인식                                               | 500장으로만 학습한 약한 모델 — 내 필체를 본 적 없음                         | 학습 데이터가 적으면 AI가 틀린다           |
| ✏️ **MNIST 재학습**   | 몇 장 가르치면 내 스타일을 맞추기 시작, 더 다양하게 그릴수록 점점 더 잘 맞춤    | Dense Head 재학습으로 내 필체 패턴이 가중치에 반영됨                        | 내가 준 데이터에 맞춰 AI를 바꿀 수 있다    |
| 🐾 **Pet 1차**        | 회색 고양이를 강아지로 분류                                                     | 검은 고양이/흰 강아지 위주 라벨링 — 색상으로만 구분하는 편향 모델           | 편향된 데이터로 학습하면 AI가 편향된다     |
| 🐾 **Pet 2차**        | 2차 학습 후에도 일부 오답 잔존                                                  | 데이터가 늘어도 완벽하지 않음                                               | AI는 절대 100%가 아니다                    |
| 🏢 **RAG (rumor)**    | 틀린 개인정보 카드를 참고해 자신있게 오답 제시                                  | 카드 내용이 틀려도 유사도는 높음 → RAG는 사실 검증 불가                     | 재료가 틀리면 AI도 틀린다                  |
| 🏢 **RAG (empty)**    | 관련 카드가 없을 때 그럴듯한 거짓말                                             | 검색된 카드가 없으면 LLM이 파라미터 기억으로 지어냄                         | AI는 모르면 지어낼 수 있다 (Hallucination) |

---

## MVP 범위

| 기능                             | 1차 MVP | 2차 MVP |
| -------------------------------- | ------- | ------- |
| MNIST 손글씨 학습 (스토리/단독)  | O       |         |
| MNIST 개인 best 정확도 기록      | O       |         |
| Pet 이미지 분류 (2라운드 편향)   | O       |         |
| RAG 마을 사무소                  | O       |         |
| 스토리 래퍼 (intro→pet→mnist→rag→ending) | O       |         |
| MNIST 도전 모드 / 리더보드       |         | O       |
