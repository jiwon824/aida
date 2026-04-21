# 페이지/컴포넌트 역할 개요

프론트엔드 5개 feature의 **페이지 책임과 하위 컴포넌트 계획**을 정리한 설계 문서입니다.
구현 착수 전 각 페이지가 무엇을 담을지 합의하는 용도이며, 구현이 진행되면 실제 상태와 일치하도록 갱신합니다.

- 대상 범위: `src/features/` 하위 5개 feature (auth / home / mnist / pet / rag)
- 참고: 기능 개념과 ML 배경은 루트 [`concept.md`](../../concept.md) 참고
- 최종 갱신 시점의 구현 상태: 모든 페이지가 스켈레톤 (`<div>...</div>`), 하위 컴포넌트·훅 미구현

---

## 라우트 맵

`src/App.tsx` 기준.

| 경로       | 페이지        | Feature | 인증 필요 | MVP | 현재 상태 |
| ---------- | ------------- | ------- | --------- | --- | --------- |
| `/login`   | `LoginPage`   | auth    | ✕         | O   | 스켈레톤  |
| `/signup`  | `SignupPage`  | auth    | ✕         | O   | 스켈레톤  |
| `/`        | `HomePage`    | home    | O         | O   | 스켈레톤  |
| `/mnist`   | `MnistPage`   | mnist   | O         | O   | 스켈레톤  |
| `/pet`     | `PetPage`     | pet     | O         | O   | 스켈레톤  |
| `/rag`     | `RagPage`     | rag     | O         | 후속 | 스켈레톤  |

> 인증 가드는 별도 태스크에서 추가 예정 (`App.tsx` 주석 참고).

---

## 1. `auth` — 로그인 / 회원가입

사용자 계정 인증을 처리하는 feature. 세션 또는 Bearer 토큰 기반.

### LoginPage (`/login`)

- **역할**: 기존 사용자 로그인 진입점
- **주요 책임**
  - 아이디·비밀번호 입력 폼 렌더
  - 로그인 API 호출 → 성공 시 `/`로 리다이렉트
  - 실패 메시지 표시
- **예정 하위 컴포넌트** (feature 전용)
  - `LoginForm` — 입력 필드와 제출 로직
- **예정 훅**
  - `useAuth` (공통 훅, `src/hooks/`) — 로그인 상태 읽기/쓰기
- **관련 API**: `src/api/auth.ts` (미생성) — `POST /api/auth/login`

### SignupPage (`/signup`)

- **역할**: 신규 사용자 가입 진입점
- **주요 책임**
  - 아이디·비밀번호·닉네임 입력 폼 렌더
  - 중복 체크, 가입 API 호출 → 성공 시 `/login`으로 이동
- **예정 하위 컴포넌트**
  - `SignupForm`
- **관련 API**: `src/api/auth.ts` — `POST /api/auth/signup`, `GET /api/auth/check-username`

---

## 2. `home` — 메인 / 모듈 선택

### HomePage (`/`)

- **역할**: 로그인 후 첫 화면, 3개 학습 모듈로 이동하는 허브
- **주요 책임**
  - MNIST / Pet / RAG 모듈 카드 렌더 (픽셀 아트 스타일)
  - 사용자 정보(닉네임, 현재 점수 등) 표시
  - 모듈 카드 클릭 → 해당 페이지로 라우팅
- **예정 하위 컴포넌트**
  - `ModuleCard` — 각 학습 모듈 진입 카드
  - `UserBadge` — 상단 사용자 정보 표시
- **관련 API**: 사용자 프로필 조회 (필요 시)

---

## 3. `mnist` — MNIST 손글씨 학습

0~9 손글씨 수집 → Dense 레이어 재학습 → 리더보드 경쟁. ML 처리는 브라우저(TensorFlow.js).

### MnistPage (`/mnist`)

- **역할**: 손글씨 수집·학습·평가·리더보드를 한 페이지에서 진행
- **주요 책임**
  - 0~9 각 10번 그리기 진행 흐름 제어
  - 사전학습 모델 로드 → Dense 레이어 fine-tuning 트리거
  - 학습 진행률 표시 (30 에폭)
  - 개인 Dense 가중치 서버 저장 / 복원
  - 리더보드 조회 및 제출
- **예정 하위 컴포넌트**
  - `DigitCanvas` — 숫자 입력용 픽셀 캔버스 (마우스·터치 드로잉)
  - `CollectionProgress` — 0~9 각 10장 수집 진행도
  - `TrainingStatus` — 에폭·손실·정확도 표시
  - `Leaderboard` — 리더보드 UI
- **예정 훅** (feature 전용)
  - `useModel` — TF.js 모델 로드/재학습
  - `useAugmentation` — 100장 → 700장 증강
  - `useDigitSamples` — 수집된 샘플 상태 관리
- **관련 API**: `src/api/mnist.ts` — Dense 가중치 저장/조회, 리더보드 조회/제출
- **서버 전송 데이터**: Dense 레이어 weights/bias만 (이미지 원본 아님)

---

## 4. `pet` — 이미지 분류 + 데이터 편향 체험

편향된 데이터셋으로 1차 학습 → 오답 관찰 → 다양한 데이터셋 추가 후 2차 학습 → 성능 비교.
**사용자는 라벨링에 참여하지 않음** — 데이터 편향 자체를 관찰하는 것이 목적.

### PetPage (`/pet`)

- **역할**: "데이터가 편향되면 AI도 편향된다"를 체험시키는 학습 흐름
- **주요 책임**
  - MobileNet v2 로드 (특징 추출기, 동결)
  - 1차 편향 데이터셋으로 Classifier Head 학습
  - 테스트 이미지 분류 결과 표시 (오답 강조)
  - 2차 다양성 데이터셋 추가 학습
  - 1차 vs 2차 성능 비교 시각화
- **예정 하위 컴포넌트**
  - `BiasedDatasetPreview` — 편향 데이터셋 미리보기 (검은 고양이 / 흰 강아지)
  - `DiverseDatasetPreview` — 다양성 데이터셋 미리보기
  - `TestImageGallery` — 테스트 이미지 + 예측 결과 표시
  - `AccuracyComparison` — 1차/2차 정확도 비교 차트
- **예정 훅**
  - `useMobileNet` — MobileNet 로드 및 임베딩 추출
  - `useClassifierHead` — Dense Head 학습/예측
- **관련 API**: 없음 (전부 브라우저 로컬 처리)

---

## 5. `rag` — RAG 도서관 사서

지식 카드를 만들고 AI에게 질문 → 카드 기반 답변. 서버(FastAPI + pgvector + OpenAI) 경유.
**MVP 1차 범위 외** — 스켈레톤만 유지, 후속 스프린트에서 구현.

### RagPage (`/rag`)

- **역할**: 지식 카드 CRUD + 질문·답변 UI
- **주요 책임**
  - 지식 카드 작성·편집·삭제
  - 질문 입력 → 서버에 전달 → 답변 + 참고 카드 표시
  - 카드가 틀리면 답변도 틀리는 경험 유도
- **예정 하위 컴포넌트**
  - `KnowledgeCardEditor` — 카드 작성/편집 폼
  - `KnowledgeCardList` — 보유 카드 목록
  - `ChatWindow` — 질문 입력 + 답변 스트리밍 표시
  - `RetrievedCardList` — 답변 근거로 사용된 카드 표시
- **예정 훅**
  - `useCards` — 카드 CRUD 상태 관리
  - `useAsk` — 질문 전송 및 응답 수신
- **관련 API**: `src/api/rag.ts` — 카드 CRUD, 질문 전송

---

## 문서 유지 규칙

- **페이지 파일이 바뀌면 이 문서도 같은 PR에서 갱신**한다. 특히 라우트 경로, 하위 컴포넌트 목록, 관련 API 경로.
- 하위 컴포넌트가 실제로 만들어진 뒤에는 "예정"이라는 표현을 제거하고 실제 파일 경로(`features/xxx/components/Yyy.tsx`)를 병기한다.
- 공통 컴포넌트(`src/components/`)와 공통 훅(`src/hooks/`)은 이 문서 범위 밖. 별도 문서 또는 인라인 JSDoc으로 관리한다.
