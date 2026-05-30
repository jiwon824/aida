# 프론트엔드 코딩 가이드

본 프로젝트 인증은 세션 기반 + CSRF 보호를 사용한다. 상태 변경 요청(`POST`, `PATCH`, `PUT`, `DELETE`)에는 반드시 CSRF 토큰 헤더를 포함하고, 모든 API 요청은 `credentials: 'include'`를 기준으로 구현한다. 프론트는 이 규칙을 공통 API 레이어에서 처리하고 페이지 단에서 임의로 우회하지 않는다.

## 기술 스택

- React 19 + TypeScript + Vite
- Tailwind CSS (레이아웃 유틸리티)
- fetch (서버 API 호출, 별도 라이브러리 없음)
- useState / useReducer (상태관리, 별도 라이브러리 없음)
- TensorFlow.js (브라우저 ML 추론 - 필요 시 설치)

## 디자인 스타일

- 스타듀밸리 스타일 픽셀 아트 UI
- 커스텀 에셋 사용 (shadcn/ui 등 UI 라이브러리 사용하지 않음)
- 픽셀 폰트 사용 예정 (DungGeunMo 등)

## 폴더 구조 및 파일 배치 규칙

```
src/
├── api/                    # fetch 함수 (Spring 백엔드 API 호출)
├── assets/
│   ├── fonts/              # 픽셀 폰트 파일
│   ├── images/             # common/story/advanced 이미지
│   └── sprites/            # common/characters/story/advanced 스프라이트
├── components/             # 공통 컴포넌트 (2개 이상 feature에서 사용하는 것만)
├── hooks/                  # 공통 훅 (2개 이상 feature에서 사용하는 것만)
├── features/               # 기능별 도메인
│   ├── auth/               # 로그인, 회원가입
│   ├── landing/            # 서비스 소개 랜딩 (비인증, 루트 /)
│   ├── home/               # 모듈 선택 화면 (/home)
│   ├── mnist/              # MNIST 손글씨 학습
│   ├── pet/                # 이미지 분류 (고양이/강아지)
│   ├── rag/                # RAG 마을 사무소 개인정보 카드 체험
│   └── story/              # intro/pet/mnist/rag/ending 스토리 UI
│       ├── shared/         # 공통 프레임, 대화창, 공통 CSS
│       ├── intro/          # intro 전용 UI/CSS
│       ├── pet/            # pet 전용 UI/CSS
│       ├── mnist/          # mnist 전용 UI/CSS
│       ├── rag/            # rag 전용 UI/CSS
│       └── ending/         # ending 전용 UI/CSS
├── App.tsx                 # 라우터 설정
├── index.css               # Tailwind import + 전역 스타일
└── main.tsx                # 엔트리포인트
```

```
docs/
├── assets-guide.md
├── story-workspace-guide.md
├── story-publishing-guide.md
└── story-onboarding/
    ├── reference/           # 원본 대본/JSON
    └── parts/               # 파트별 작업 참고 JSON
```

### 파일을 어디에 넣을지 판단 기준

1. **특정 feature 전용** → `features/{feature}/components/` 또는 `features/{feature}/hooks/`
2. **2개 이상 feature에서 공유** → `src/components/` 또는 `src/hooks/`
3. **서버 API 호출 함수** → `src/api/`
4. **페이지 컴포넌트 (라우터에 연결)** → `features/{feature}/pages/`

### 예시

```
# MNIST 캔버스 컴포넌트 → MNIST 전용
features/mnist/components/DigitCanvas.tsx

# 로그인 API 함수 → api 폴더
api/auth.ts

# PixelButton → 여러 feature에서 사용
components/PixelButton.tsx

# TF.js 모델 로딩 훅 → MNIST 전용
features/mnist/hooks/useModel.ts

# 인증 상태 확인 훅 → 여러 feature에서 사용
hooks/useAuth.ts
```

## 코드 규칙

- 파일당 300줄 이내. 넘으면 컴포넌트 분리.
- 파일이 3개 이상 모일 때 폴더를 만든다. 그 전까지는 플랫하게.
- 서버 상태는 fetch + useState로 처리. TanStack Query, Zustand 사용하지 않음.
- Tailwind는 레이아웃(flex, grid, spacing, responsive)에 사용. 시각 디자인은 커스텀 에셋.
- 경로 alias: `@/` = `src/` (예: `import X from '@/components/PixelButton'`)

## 반응형 / 뷰포트

- **설계 baseline**: 1280×800 (태블릿 landscape — 주 타겟).
- **viewport 채움**: `min-height: 100dvh`, 배경 이미지는 `background-size: cover`로 전체 채움.
- **fluid 레이아웃**: 고정 `width: 1280px` 같은 박스 금지. flex/percentage/dvh 기반으로 작성.
- **픽셀 아이콘 선명도**: `image-rendering: pixelated` 전역 적용. 스케일해도 blur 없음.
- **모바일(< 768px) 대응**: 1차 MVP 범위 밖. 필요하면 "가로 태블릿 권장" 안내 정도만.

## 커밋 컨벤션

```
타입: 변경 사항 요약
```

| 타입     | 설명                      |
| -------- | ------------------------- |
| feat     | 새로운 기능 추가          |
| fix      | 버그 수정                 |
| chore    | 빌드, 패키지 매니저 수정  |
| refactor | 리팩토링 (기능 변경 없음) |
| style    | 코드 스타일 변경          |
| docs     | 문서 수정                 |

## 브랜치 컨벤션

```
fe-feat/기능명    # 기능 개발
fe-fix/버그명     # 버그 수정
fe-chore/작업명   # 설정, 빌드 관련
```

## 백엔드 API

- Base URL: `/api`
- 인증: 세션 기반 인증 + CSRF 보호
- 앱 시작 또는 인증 화면 진입 시 `GET /api/auth/csrf`로 토큰을 확보한다.
- 상태 변경 요청(`POST`, `PATCH`, `PUT`, `DELETE`)은 공통 API 레이어에서 CSRF 헤더를 붙인다.
- 모든 API 요청은 `credentials: 'include'`를 사용한다.
- MNIST, Auth만 서버 API 사용. Pet 학습은 전부 브라우저 로컬 처리.

# Story 작업 규칙

- 스토리 UI 작업 구조는 `docs/story-workspace-guide.md`를 따른다.
- 스토리 대사 입력과 퍼블리싱 기준은 `docs/story-publishing-guide.md`를 따른다.
- 에셋 위치와 파일명은 `docs/assets-guide.md`를 따른다.
- `features/story/shared`는 공통 영역이므로 수정 전 팀에 공유한다.
- 파트별 작업은 `features/story/intro`, `features/story/pet`, `features/story/mnist`, `features/story/rag`, `features/story/ending` 안에서 진행한다.
