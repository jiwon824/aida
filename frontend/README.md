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
├── components/         # 공통 컴포넌트
├── hooks/              # 공통 훅
├── features/
│   ├── auth/           # 로그인/회원가입
│   ├── landing/        # 서비스 소개 랜딩 (비인증, /)
│   ├── home/           # 모듈 선택 화면 (/home)
│   ├── mnist/          # MNIST 손글씨 학습
│   ├── pet/            # 이미지 분류 학습
│   └── rag/            # RAG 체험
├── App.tsx
├── index.css
└── main.tsx
```

## 학습 모듈

| 모듈  | 설명                              | ML 처리                  |
| ----- | --------------------------------- | ------------------------ |
| MNIST | 손글씨 숫자 인식 + 개인화 학습    | 브라우저 (TensorFlow.js) |
| Pet   | 고양이/강아지 분류 + 편향 체험    | 브라우저 (TensorFlow.js) |
| RAG   | 도서관 사서 체험 + 근거 기반 답변 | 서버 (FastAPI + OpenAI)  |
