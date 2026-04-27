# 2026-04-23 API 연동 준비 정리

## 목적

S14P31D105 프론트엔드에서 노션 API 명세와 현재 저장소 상태를 대조해,
어디를 어디에 연동해야 하는지와 안전한 작업 순서를 확정한다.

## 확인한 기준 자료

1. 프로젝트 프론트 규칙
- `frontend/CLAUDE.md`
- `.gemini/GEMINI.md`

2. 노션 캐시
- 메인 페이지: `자율 프로젝트`
- 상위 안내 페이지: `API 명세서`
- 실제 연동 기준 표: `2026-04-20 10:12 1순위 API 명세서 초안`
- 엔드포인트 상세 예시: `Pet 랜덤 이미지 목록 조회`

3. 현재 코드
- `frontend/src/api/auth.ts`
- `frontend/src/hooks/useAuth.tsx`
- `frontend/src/features/auth/pages/LoginPage.tsx`
- `frontend/src/features/auth/pages/SignupPage.tsx`
- `frontend/src/features/home/pages/HomePage.tsx`
- `frontend/src/features/mnist/pages/MnistPage.tsx`
- `frontend/src/features/pet/pages/PetPage.tsx`
- `frontend/src/features/rag/pages/RagPage.tsx`

4. 백엔드 실제 구현 흔적
- `backend/src/main/java/.../AuthController.java`
- `backend/src/main/java/.../SecurityConfig.java`
- `backend/src/main/java/.../CsrfController.java`

## 핵심 결론

### 2026-04-27 업데이트

- 노션 프로젝트 루트와 프로필 관련 API 상세 페이지를 다시 동기화했다.
- 백엔드 저장소에서 `GET /api/users/me`, `PATCH /api/users/me` 실제 구현을 확인했다.
- `origin/dev` 최신화 후 백엔드 저장소에서 `GET /api/characters` 컨트롤러와 서비스 구현도 확인했다.
- 프론트는 프로필 조회/수정 API와 캐릭터 목록 API를 연결하고, 캐릭터 목록 요청이 일시 실패해도 현재 선택 캐릭터와 닉네임 수정은 계속 사용할 수 있게 처리한다.

### 2026-04-27 프론트 담당 기준 정리

- 프론트 담당 기준으로는 프로필 조회/수정 API 연결, `/profile` 라우트, 네비게이션 진입, 닉네임/캐릭터 저장 UI, 미리보기 모드, 캐릭터 목록 실패 fallback까지 구현되어 있다.
- API 계약 테스트에서 `GET /users/me`, `PATCH /users/me`, `GET /characters` 호출 경로와 메서드, `PATCH` 요청 body를 고정했다.
- `백엔드 실행 기준 검증`은 프론트 코드가 부족하다는 뜻이 아니라, 실제 백엔드 서버를 켠 상태에서 브라우저 저장 흐름을 끝까지 눌러보는 통합 확인을 뜻한다.
- 최신 `origin/dev` 기준으로 프로필 조회/수정과 캐릭터 목록은 모두 백엔드 구현이 확인된다. 남은 일은 로컬에서 프론트/백엔드 서버를 함께 켜고 로그인 후 저장 흐름을 브라우저로 눌러보는 통합 검증이다.

### 1. 노션 메인 API 페이지만 보면 부족하다

`API 명세서` 메인 페이지 markdown에는 표 데이터 자체보다 인라인 DB 컬렉션 연결 정보가 먼저 보인다.
실제 프론트 연동에 필요한 정보는 다음 두 종류의 캐시 문서를 기준으로 봐야 한다.

- 요약 표 문서: `2026-04-20 10:12 1순위 API 명세서 초안`
- 엔드포인트 상세 문서: 각 API별 `database_record` markdown

즉, 이번 연동 작업의 명세 원본은 메인 페이지가 아니라 flatten 된 DB 레코드들이다.

### 2. 현재 프론트 연동은 인증/인가 범위까지 연결된 상태다

- `auth.ts`는 `/api/auth/csrf`, `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`를 공통 응답 형식으로 호출한다.
- `useAuth.tsx`는 이 API 모듈을 사용한다.
- `LoginPage.tsx`는 `useAuth()`를 통해 로그인 흐름을 사용한다.
- `SignupPage.tsx`도 `auth.ts`를 재사용하도록 이관되었다.
- 상태 변경 요청은 공통 API 레이어에서 CSRF 토큰을 먼저 발급받고 `X-CSRF-TOKEN` 헤더를 붙이도록 정리되었다.
- `ProtectedRoute`와 `PublicOnlyRoute`를 추가해, 비로그인 사용자의 보호 라우트 접근을 막고 로그인 사용자의 `/login`, `/signup` 재진입을 초기 세션 복원까지 포함해 차단한다.
- `LoginPage.tsx`는 보호 라우트에서 보낸 원래 경로를 읽어, 로그인 성공 시 해당 화면으로 복귀시킨다.
- `NavBar`는 현재 로그인 상태를 반영하고, 로그아웃 실패 시 성공처럼 이동하지 않도록 처리한다.

즉, 인증/인가는 현재 기준으로 프론트 공통 API 레이어와 라우트 가드까지 정리된 상태다.

### 3. Home, MNIST, RAG는 아직 API 연동 준비 단계다

- `HomePage.tsx`는 모듈 카드 3개를 정적으로 렌더링한다.
- `MnistPage.tsx`는 아직 플레이스홀더다.
- `RagPage.tsx`는 아직 플레이스홀더다.

즉, 인증 외에는 프론트 API 연동이 사실상 시작 전이다.

### 4. Pet은 지금 당장 API 연동 대상이 아니다

노션 1순위 문서 기준으로 이번 주 방침은 아래와 같다.

- Pet 학습: 프론트 브라우저 로컬 처리 우선
- RAG: 이번 주 범위 제외
- MNIST: 개인 마지막 레이어 저장/조회만 서버 최소 구현

따라서 현재 우선순위는 `Auth 정리 -> Home 필요 여부 판단 -> MNIST 연동 설계`가 맞다.
Pet을 서버 API로 옮기는 것은 현재 문서 기준 우선 작업이 아니다.

### 5. 백엔드 구현 상태는 노션 계획보다 좁다

현재 저장소에서 직접 확인된 백엔드 API는 아래다.

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/auth/csrf`
- `GET /api/users/me`
- `PATCH /api/users/me`
- `GET /api/characters`

아직 저장소에서 바로 확인되지 않은 것:

- `GET /api/mnist/personal-layer`
- `POST /api/mnist/personal-layer`

즉, 노션의 1순위 명세는 "목표 명세"이고, 현재 저장소 구현은 인증, 프로필 조회/수정, 캐릭터 목록까지 현실화된 상태다. 프론트는 캐릭터 목록 요청이 실패해도 프로필 기본 저장 흐름을 막지 않도록 실패 허용 흐름을 둔다.

## 프론트 작업 범위 제약

- 수정 범위는 `frontend/` 내부로 한정한다.
- 백엔드나 AI 코드 수정은 하지 않는다.
- 다른 프론트 담당자의 화면이나 공용 구조를 불필요하게 흔들지 않는다.
- 현재 프론트 규칙상 외부 상태관리 라이브러리와 외부 UI 라이브러리는 도입하지 않는다.
- API 호출은 `src/api/` 레이어로 모으고, 페이지에서는 가능하면 직접 `fetch`를 늘리지 않는다.

## 추천 작업 순서

### A안. 가장 안전한 순서

1. Home API는 보류 또는 최소화
- 현재 화면은 정적 카드 3개라서 API 없이도 기능상 문제 없음
- 팀 합의 전에는 굳이 서버 연동을 만들지 않는 편이 안전

2. MNIST 연동은 백엔드 실제 구현 확인 후 착수
- 실제 엔드포인트가 생기면 `src/api/mnist.ts` 추가
- 저장/불러오기만 서버에 붙이고, 학습/추론 UI는 브라우저 로컬 유지

### B안. 노션 기준 선행 스캐폴드 방식

1. `src/api/auth.ts` 정리
2. `src/api/user.ts`와 `src/api/mnist.ts` 인터페이스만 먼저 작성
3. 실제 백엔드 구현 여부에 따라 페이지 연결은 분리 진행

장점:
- 프론트 구조는 빨리 정리된다.

단점:
- 아직 없는 API에 맞춘 빈 코드가 생길 수 있다.

### 권장안

현 시점 권장안은 A안이다.

이유:
- 현재 저장소에서 실제 구현이 확인된 API가 인증에 집중되어 있다.
- 노션 문서상 Pet/RAG는 이번 주 API 우선 범위가 아니다.
- 프론트만 수정한다는 제약을 지키면서도 가장 확실하게 전진할 수 있다.

## 다음 구현 턴에서 바로 할 일

1. `dev` 최신화 후 새 `fe-*` 브랜치를 `dev` 기준으로 생성
2. `mnist/personal-layer`의 백엔드 실제 구현 여부를 재확인하고, 구현된 범위만 프론트 API 모듈 설계
3. 프로필 화면은 `users/me`와 `characters` 기준으로 연결하고, 캐릭터 목록 요청 실패 시 graceful fallback 유지
4. 인증 이후 진입 화면을 `/home`으로 고정할지, 온보딩/튜토리얼을 추가할지 팀 합의를 반영

## ENV 확인 결과

- 저장소에는 실행용 `.env` 자체는 없고, 백엔드용 템플릿 파일 `backend/src/main/resources/application-local.properties.example`가 있다.
- 노션에는 `.env` 페이지가 존재하며, DB/Redis/AWS 관련 실제 값이 포함되어 있다.
- 노션 `.env` 페이지에는 민감한 자격정보가 포함되어 있으므로, 그대로 재사용하기보다 로컬 안전 보관 여부와 키 교체 필요성을 먼저 판단해야 한다.

## 운영 메모

- 안티그래비티의 `auto-mr`는 프론트 UI 변경 시 로컬 화면 캡처와 GitLab MR 본문 반영을 자동화하는 보조 워크플로우다.
- 현재 workspace hook에서 확인된 것은 PowerShell 기반 pre/post tool hook뿐이며, 터미널 점유 회피를 직접 강제하는 규칙은 이번 탐색에서는 찾지 못했다.
- 과거 bash 강제 규칙은 셸 우열보다 무한로딩 원인 오인에서 나온 운영 흔적일 가능성이 높다.