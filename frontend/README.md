# 에이~아이다 프론트엔드

브라우저에서 동작하는 AI 교육 플랫폼의 프론트엔드입니다.

## 기술 스택

- **프레임워크**: React 19 + TypeScript
- **빌드**: Vite 8
- **스타일링**: Tailwind CSS + 커스텀 픽셀 아트 에셋
- **패키지 매니저**: pnpm

## 실행 방법

```bash
# 의존성 설치
pnpm install

# 개발 서버
pnpm dev

# 프로덕션 빌드
pnpm build

# 빌드 미리보기
pnpm preview
```

## 폴더 구조

```
src/
├── api/                # 서버 API 호출
├── assets/             # 폰트, 이미지, 스프라이트
│   ├── images/         # common/story/advanced 이미지
│   └── sprites/        # common/characters/story/advanced 스프라이트
├── components/         # 공통 컴포넌트
├── hooks/              # 공통 훅
├── features/
│   ├── auth/           # 로그인/회원가입
│   ├── landing/        # 서비스 소개 랜딩 (비인증, /)
│   ├── home/           # 모듈 선택 화면 (/home)
│   ├── mnist/          # MNIST 손글씨 학습
│   ├── pet/            # 이미지 분류 학습
│   ├── rag/            # RAG 체험
│   └── story/          # intro/pet/mnist/rag/ending 스토리 UI
│       ├── shared/     # 공통 프레임, 대화창, 공통 CSS
│       ├── intro/      # intro 전용 UI/CSS
│       ├── pet/        # pet 전용 UI/CSS
│       ├── mnist/      # mnist 전용 UI/CSS
│       ├── rag/        # rag 전용 UI/CSS
│       └── ending/     # ending 전용 UI/CSS
├── App.tsx
├── index.css
└── main.tsx
```

```
docs/
├── assets-guide.md
├── story-workspace-guide.md
├── story-publishing-guide.md
└── story-onboarding/
    ├── reference/       # 원본 대본/JSON
    └── parts/           # 파트별 작업 참고 JSON
```

## 학습 모듈

| 모듈  | 설명                              | ML 처리                  |
| ----- | --------------------------------- | ------------------------ |
| MNIST | 손글씨 숫자 인식 + 개인화 학습    | 브라우저 (TensorFlow.js) |
| Pet   | 고양이/강아지 분류 + 편향 체험    | 브라우저 (TensorFlow.js) |
| RAG   | 마을 사무소 개인정보 카드 + 근거 기반 답변 | 서버 (FastAPI + OpenAI)  |

# Story 작업 문서

- 스토리 UI 작업 구조: `docs/story-workspace-guide.md`
- 스토리 대사/퍼블리싱 기준: `docs/story-publishing-guide.md`
- 에셋 위치와 파일명 규칙: `docs/assets-guide.md`

스토리 작업은 `intro`, `pet`, `mnist`, `rag`, `ending` 파트별 폴더와 CSS 파일에서 진행합니다. 공통 컴포넌트나 `story.css`를 수정할 때는 팀에 먼저 공유합니다.
