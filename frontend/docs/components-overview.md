# 페이지/컴포넌트 역할 개요

프론트엔드 feature/page의 **페이지 책임과 현재 구현 상태**를 정리한 문서입니다.
구현 착수 전 각 페이지가 무엇을 담을지 합의하는 용도이며, 구현이 진행되면 실제 상태와 일치하도록 갱신합니다.

- 대상 범위: `src/features/` 하위 feature 및 인증 관련 공통 흐름
- 참고: 기능 개념과 ML 배경은 루트 [`concept.md`](../../concept.md) 참고
- 최종 갱신 시점의 구현 상태:
  - 랜딩, 홈, 로그인, 프로필, 인증 가드, NavBar 로그인 상태 UI까지 반영됨
  - 회원가입, MNIST, RAG 페이지 본문은 아직 스켈레톤 또는 초기 상태

---

## 라우트 맵

`src/App.tsx` 기준.

| 경로      | 페이지         | Feature  | 인증 필요 | MVP | 현재 상태 |
| --------- | -------------- | -------- | --------- | --- | --------- |
| `/`       | `LandingPage`  | landing  | ✕         | O   | 구현됨    |
| `/login`  | `LoginPage`    | auth     | ✕         | O   | 구현됨    |
| `/signup` | `SignupPage`   | auth     | ✕         | O   | 스켈레톤  |
| `/home`   | `HomePage`     | home     | O         | O   | 구현됨    |
| `/profile` | `ProfilePage` | profile  | O         | O   | 구현됨    |
| `/mnist`  | `MnistPage`    | mnist    | O         | O   | 스켈레톤  |
| `/pet`    | `PetPage`      | pet      | O         | O   | 스켈레톤  |
| `/rag`    | `RagPage`      | rag      | O         | 후속 | 스켈레톤  |

추가 공통 흐름:

- `Layout`은 모든 라우트에서 공통 `NavBar`와 `main` 레이아웃을 렌더링한다.
- `ProtectedRoute`는 `/home`, `/profile`, `/mnist`, `/pet`, `/rag`에 적용되어 비인증 사용자를 `/login`으로 보낸다.
- 로그인 상태 사용자가 `/`에 접근하면 `LandingPage`에서 `/home`으로 리다이렉트한다.

---

## 1. `auth` — 로그인 / 회원가입

사용자 계정 인증을 처리하는 feature. 현재 구현 기준은 **세션 기반 인증 + CSRF 보호**다.

### LoginPage (`/login`)

- **역할**: 기존 사용자 로그인 진입점
- **주요 책임**
  - 아이디·비밀번호 입력 폼 렌더
  - 로그인 API 호출 → 성공 시 `/home`으로 이동
  - 실패 메시지 표시
- **현재 상태**
  - 페이지 UI 구현 완료
  - `useAuth`를 통해 로그인 요청 연결 완료
  - 에러 메시지 표시 구현 완료
- **관련 공통 훅 / 컴포넌트**
  - `src/hooks/useAuth.tsx`
  - `src/components/ProtectedRoute.tsx`
- **관련 API**
  - `src/api/auth.ts` — `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
  - `src/api/client.ts` — `GET /api/auth/csrf` 및 mutation 요청 시 CSRF 헤더 처리

### SignupPage (`/signup`)

- **역할**: 신규 사용자 가입 진입점
- **주요 책임**
  - 아이디·비밀번호·닉네임 입력 폼 렌더
  - 중복 체크, 가입 API 호출 → 성공 시 `/login`으로 이동
- **현재 상태**
  - 라우트는 연결되어 있음
  - 페이지 본문은 아직 스켈레톤
- **관련 API**
  - 회원가입 API는 아직 프론트 미연결

---

## 2. `home` — 메인 / 모듈 선택

### LandingPage (`/`)

- **역할**: 비인증 사용자의 첫 진입 화면
- **주요 책임**
  - 서비스 소개 문구와 CTA 제공
  - 로그인 페이지로 이동
  - 로그인 상태 사용자 접근 시 `/home`으로 리다이렉트
- **현재 상태**
  - UI 구현 완료
  - CTA `/login` 연결 완료
  - 로그인 사용자 리다이렉트 반영됨

### HomePage (`/home`)

- **역할**: 로그인 후 첫 화면, 3개 학습 모듈로 이동하는 허브
- **주요 책임**
  - MNIST / Pet / RAG 모듈 카드 렌더 (픽셀 아트 스타일)
  - 모듈 카드 클릭 → 해당 페이지로 라우팅
- **현재 상태**
  - 페이지 UI 구현 완료
  - `ModuleCard`로 세 개 모듈 진입 카드 렌더
  - 별도 사용자 정보 패널은 아직 없음
- **하위 컴포넌트**
  - `ModuleCard` — 각 학습 모듈 진입 카드
- **관련 API**: 사용자 프로필 조회 (필요 시)

### 공통 인증 UI (`Layout` / `NavBar`)

- `src/components/NavBar.tsx`
  - 로그인 상태일 때 닉네임 표시
  - 로그아웃 버튼 표시
  - 로그아웃 성공 시 `/`로 이동
- `src/hooks/useAuth.tsx`
  - 앱 시작 시 `GET /api/auth/me`로 세션 확인
  - 로그인/로그아웃 상태를 Context로 제공

---

## 3. `mnist` — MNIST 손글씨 학습

## 3. `profile` — 내 농장 프로필

로그인한 사용자의 닉네임과 선택 캐릭터를 확인하고 수정하는 feature. 현재 구현 기준은 `users/me` API와 캐릭터 목록 fallback을 함께 사용한다.

### ProfilePage (`/profile`)

- **역할**: 사용자의 학습 정체성을 보여주고 닉네임/캐릭터 선택을 수정하는 화면
- **현재 상태**
  - 보호 라우트 연결 완료
  - NavBar 닉네임 클릭 시 `/profile` 진입
  - `GET /api/users/me`, `PATCH /api/users/me` 연결 완료
  - `GET /api/characters` 연결 완료
  - 캐릭터 목록 요청이 일시 실패해도 현재 선택 캐릭터와 닉네임 수정은 계속 가능
  - 로컬 미리보기용 `previewAuth=1` 모드 제공
- **주요 책임**
  - 현재 닉네임, 로그인 아이디, 가입일, 선택 캐릭터 표시
  - 닉네임 길이 검증 및 변경 여부 감지
  - 선택 캐릭터 변경 또는 미선택 상태 저장
  - 저장 중/성공/오류/변경 없음 상태 메시지 표시
- **하위 컴포넌트 / 데이터**
  - `ProfileHeroPanel` — 현재 선택 캐릭터, 닉네임, 아이디, 가입일 표시
  - `ProfileStatusPanel` — 로딩/오류 상태 패널 표시
  - `profilePreview.ts` — 로컬 미리보기용 프로필/캐릭터 데이터와 preview mode 판정
- **관련 유틸**
  - `src/features/profile/utils/profileForm.ts` — 닉네임 검증, 변경 감지, 이미지 경로 정규화, 캐릭터 fallback 목록 생성
- **관련 API**
  - `src/api/user.ts` — `GET /api/users/me`, `PATCH /api/users/me`, `GET /api/characters`

---

## 4. `mnist` — MNIST 손글씨 학습

0~9 손글씨 수집 → Dense 레이어 재학습 → 리더보드 경쟁. ML 처리는 브라우저(TensorFlow.js).

### MnistPage (`/mnist`)

- **역할**: 손글씨 수집·학습·평가·리더보드를 한 페이지에서 진행
- **현재 상태**
  - 보호 라우트만 연결됨
  - 페이지 본문은 스켈레톤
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

## 5. `pet` — 이미지 분류 + 데이터 편향 체험

편향된 데이터셋을 사용자가 직접 1차 라벨링 → 학습 및 오답 관찰 → 다양한 데이터셋 2차 라벨링 → 재학습 및 성능 비교.
라벨과 모델은 모두 프론트 메모리 상태만 사용하며, 새로고침 시 초기화된다.

### PetPage (`/pet`)

- **역할**: "데이터가 편향되면 AI도 편향된다"를 체험시키는 학습 흐름
- **현재 상태**
  - 보호 라우트만 연결됨
  - 페이지 본문은 스켈레톤
- **주요 책임**
  - 1차/2차 이미지 단건 라벨링 UX 제공 (버튼 + 좌우 키보드)
  - MobileNet v2 로드 (특징 추출기, 동결)
  - 1차 편향 데이터셋으로 Classifier Head 학습
  - 테스트 이미지 분류 결과 표시 (오답 강조)
  - 2차 다양성 데이터셋 추가 학습
  - 1차 vs 2차 성능 비교 시각화
- **예정 하위 컴포넌트**
  - `PetLabelingScreen` — 1차/2차 라벨링 공통 화면
  - `TestImageGallery` — 테스트 이미지 + 예측 결과 표시
  - `AccuracyComparison` — 1차/2차 정확도 비교 차트
- **예정 훅**
  - `useMobileNet` — MobileNet 로드 및 임베딩 추출
  - `useClassifierHead` — Dense Head 학습/예측
- **관련 API**: 없음 (전부 브라우저 로컬 처리)

---

## 6. `rag` — RAG 마을 사무소

마을 사무소에 저장된 개인정보 카드를 만들고 AI에게 질문 → 카드 기반 답변. 서버(FastAPI + pgvector + OpenAI) 경유.
**MVP 1차 범위 외** — 스켈레톤만 유지, 후속 스프린트에서 구현.

### RagPage (`/rag`)

- **역할**: 개인정보 카드 CRUD + 질문·답변 UI
- **현재 상태**
  - 보호 라우트만 연결됨
  - 페이지 본문은 스켈레톤
- **주요 책임**
  - 개인정보 카드 작성·편집·삭제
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
