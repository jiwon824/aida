# AIDA

> ## 초등학교 고학년을 대상으로 한 AI 리터러시 교육 서비스

- **서비스명**: AIDA(아이다)
- **개발 기간**: 2026.04 ~ 2026.05
- **개발 인원**: 6명
- **서비스 형태**: Web
- **주요 대상**: 초등학교 고학년

<div style="display: flex; gap: 10px; flex-wrap: wrap;">
  <img src="exec/images/AIDA_Village.png" width="600" alt="AIDA 마을 화면">
</div>

<br>

# 목차

- [기획 배경](#-기획-배경)
- [서비스 주요 기능](#-서비스-주요-기능)
- [주요 화면 및 기능 소개](#-주요-화면-및-기능-소개)
- [프로젝트 핵심 기술](#core-tech)
- [시스템 아키텍처](#architecture)
- [프로젝트 구조](#-프로젝트-구조)
- [팀 소개](#-팀-소개)
- [기술 스택](#tech-stack)

<br>

# 기획 배경

### AI를 설명으로 배우는 것이 아니라, 경험으로 이해하는 서비스

AI는 이미 일상 속에서 널리 사용되고 있지만, 어린 사용자는 AI가 제시하는 답변을 권위 있는 정답처럼 받아들이기 쉽습니다. AI가 항상 정확하거나 공정한 것은 아니기 때문에, 결과의 근거와 한계를 함께 이해하는 경험이 필요하다고 보았습니다.

AIDA는 다음과 같은 질문에서 출발했습니다.

- AI는 왜 틀릴까?
- 데이터가 바뀌면 AI 결과도 달라질까?
- AI 답변은 어떤 근거를 바탕으로 만들어질까?
- AI가 낸 결과를 그대로 믿어도 괜찮을까?

이를 바탕으로 AIDA는 어려운 AI 개념을 설명문이 아닌 실습으로 전달하기 위해 **Pet 이미지 분류**, **MNIST 손글씨 학습**, **RAG 기반 답변 생성**을 하나의 스토리 안에 연결한 교육용 웹 서비스로 개발되었습니다.

<br>

# 서비스 주요 기능

### 스토리 기반 학습 흐름

- 사용자가 AIDA 마을에 입장해 여러 캐릭터와 상호작용
- Pet, MNIST, RAG 챕터를 순차적으로 진행
- 각 챕터의 AI 개념을 대사, 선택지, 미션, 미니게임으로 전달
- 최종 엔딩에서 전체 학습 메시지를 정리

### Pet 이미지 분류 학습

- 고양이/강아지 이미지를 사용자가 직접 라벨링
- 편향된 데이터로 학습했을 때 발생하는 오답 확인
- 다양한 데이터를 추가했을 때 결과가 개선되는 과정 체험
- 데이터 편향, 일반화, 전이학습 개념 전달

### MNIST 손글씨 학습

- 사용자가 0~9 숫자를 직접 그림
- 입력한 손글씨 데이터를 기반으로 AI 재학습
- 학습 전후 예측 결과 비교
- 데이터 증강, 개인화 학습, 모델 재학습 개념 전달

### MNIST 산성비 게임

- 학습한 손글씨 AI를 게임 플레이에 활용
- 떨어지는 숫자 카드를 손글씨로 입력해 정답 처리
- “내가 학습시킨 AI가 실제로 동작한다”는 경험 제공

### RAG 마을 사무소

- 마을 사무소에 저장된 개인정보 카드에 따라 AI 답변 변화 확인
- 카드가 없거나 잘못된 정보를 제공했을 때 답변 품질 저하 체험
- 검색 기반 생성, 근거 기반 답변, 환각 현상 개념 전달

<br>

# 주요 화면 및 기능 소개

### 1. 스토리 인트로

<div style="display: flex; gap: 10px; flex-wrap: wrap;">
  <img src="exec/images/intro_00.png" width="300" alt="AIDA 인트로 화면">
  <img src="exec/images/intro_01.png" width="300" alt="AIDA 스토리 화면">
</div>

- 사용자는 AIDA 마을에 입장해 AI와 관련된 문제 상황을 마주합니다.
- 캐릭터 대사와 스토리 연출을 통해 학습 모듈로 자연스럽게 진입합니다.

### 2. Pet 이미지 분류

<div style="display: flex; gap: 10px; flex-wrap: wrap;">
  <img src="exec/images/PET_01.gif" width="300" alt="Pet 라벨링 화면">
  <img src="exec/images/PET_02.gif" width="300" alt="Pet 결과 화면">
</div>

- 사용자는 고양이와 강아지 이미지를 직접 라벨링합니다.
- 1차 학습에서는 편향된 데이터셋으로 AI가 잘못 판단하는 상황을 확인합니다.
- 2차 학습에서는 다양한 데이터를 추가해 결과가 개선되는 과정을 비교합니다.

### 3. MNIST 손글씨 학습

<div style="display: flex; gap: 10px; flex-wrap: wrap;">
  <img src="exec/images/MNIST_01.gif" width="300" alt="MNIST 학습 화면">
  <img src="exec/images/MNIST_02.gif" width="300" alt="MNIST 손글씨 입력 화면">
</div>

- 사용자가 숫자별 손글씨 데이터를 직접 입력합니다.
- 입력 데이터는 서버에 저장되고, 브라우저에서 모델 재학습에 사용됩니다.
- 학습 전후 예측 결과를 통해 AI가 데이터로 변화하는 과정을 확인합니다.

### 4. MNIST 산성비 게임

<div style="display: flex; gap: 10px; flex-wrap: wrap;">
  <img src="exec/images/GAME_01.gif" width="300" alt="산성비 게임">
</div>

- 학습 완료 후 산성비 게임이 열립니다.
- 사용자가 직접 입력한 손글씨를 AI가 판별하고, 게임 결과에 반영합니다.
- 학습 결과를 단순 수치가 아닌 인터랙션으로 경험할 수 있습니다.

### 5. RAG 마을 사무소

<div style="display: flex; gap: 10px; flex-wrap: wrap;">
  <img src="exec/images/RAG_01.gif" width="300" alt="RAG 카드 선택 화면">
  <img src="exec/images/RAG_02.gif" width="300" alt="RAG 답변 화면">
</div>

- 사용자는 AI가 참고할 개인정보 카드를 선택합니다.
- 카드의 품질과 유무에 따라 AI 답변이 어떻게 달라지는지 확인합니다.
- 답변 생성 과정에서 마을 사무소에 저장된 근거 정보의 중요성을 체험합니다.

### 6. 엔딩

<div style="display: flex; gap: 10px; flex-wrap: wrap;">
  <img src="exec/images/Ending_01.gif" width="300" alt="AIDA 엔딩 화면">
</div>

- 모든 챕터에서 배운 내용을 하나의 메시지로 정리합니다.
- AI는 틀릴 수 있으며, 데이터와 근거에 따라 결과가 달라진다는 핵심 내용을 회수합니다.

<br>

<a id="core-tech"></a>

# 프로젝트 핵심 기술

### 브라우저 기반 AI 학습

- TensorFlow.js를 활용해 브라우저에서 MNIST 손글씨 모델을 재학습합니다.
- CNN 기반 특징 추출부는 동결해 숫자의 기본 형태를 읽는 역할을 유지하고, 마지막 Dense 분류층만 사용자의 손글씨 데이터로 재학습합니다.
- 재학습 후에는 Dense 분류층의 출력 확률을 기준으로 사용자가 그린 숫자를 판단합니다.
- 사용자가 입력한 손글씨 데이터를 즉시 학습에 반영해 개인화된 예측 경험을 제공합니다.
- WebGL 기반 연산을 활용해 별도 서버 학습 없이 클라이언트에서 학습 흐름을 처리합니다.

### 데이터 증강

- 손글씨 데이터에 이동, 회전, 확대/축소, 두께 변형, 중앙 정렬 등을 적용합니다.
- 적은 수의 사용자 입력만으로도 다양한 학습 샘플을 구성합니다.
- 사용자의 입력 부담을 줄이면서 AI 학습 과정을 체험할 수 있도록 설계했습니다.

### 이미지 분류 학습

- Pet 챕터에서는 MobileNet 기반 임베딩과 브라우저 분류기를 활용합니다.
- 사용자가 직접 라벨링한 데이터로 분류기를 학습하고, 학습에는 사용하지 않은 동일한 테스트 이미지 묶음으로 1차/2차 결과를 비교합니다.
- 편향된 데이터와 다양한 데이터의 차이를 학습 결과로 확인할 수 있습니다.

### RAG 기반 답변 생성

- 사용자의 개인정보 카드 정보를 저장하고, 이를 임베딩하여 검색 가능한 형태로 관리합니다.
- 사용자가 질문하면 질문도 임베딩으로 변환하고, pgvector 유사도 검색으로 질문과 가장 관련 있는 개인정보 카드를 찾습니다.
- 검색된 카드가 있으면 해당 카드 내용을 LLM 컨텍스트에 포함해 답변을 생성하고, 카드가 없거나 잘못된 카드가 선택되면 부정확한 답변이나 환각 현상이 발생할 수 있음을 체험하게 합니다.
- pgvector 기반 유사도 검색 결과를 LLM 컨텍스트로 전달합니다.
- AI가 외부 지식과 근거를 활용해 답변하는 구조를 교육 흐름에 반영했습니다.

### 미디어 및 스토리 연출

- 캐릭터 스프라이트, 배경 이미지, 대화창, TTS, BGM, SFX를 조합해 스토리 경험을 구성합니다.
- 각 AI 학습 모듈을 별도 기능이 아니라 하나의 교육 서사로 연결합니다.

<br>

<a id="architecture"></a>

# 시스템 아키텍처

<div style="display: flex; gap: 10px; flex-wrap: wrap;">
  <img src="exec/images/System_Architecture.png" width="600" alt="시스템 아키텍쳐">
</div>

<br>

# 프로젝트 구조

```text
frontend/  React + Vite + TensorFlow.js
backend/   Spring Boot + Java 21
ai/        FastAPI 기반 RAG 서버
deploy/    Docker Compose 설정
infra/     Nginx 설정
docs/      프로젝트 문서 및 TIL
exec/      시연 자료 및 이미지
```

<br>

# 팀 소개

| 이름   | 역할               | 주요 담당 업무                                                                                                                                                                                                                                                                                                                  |
| ------ | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 김의연 | Front-End          | - Pet 학습/스토리 UI 및 체험 흐름 고도화<br>- MNIST/Pet 효과음, BGM, 사운드 훅 연동<br>- 인증 라우팅, 프로필 연동, 로컬 실행 흐름 정리<br>- 프론트엔드 시각 회귀 테스트 및 빌드 안정화                                                                                                                                          |
| 송혜진 | Front-End          | - React/Vite 프론트엔드 프로젝트 구조 및 공통 레이아웃 구축<br>- 로그인/회원가입 화면, 인증 API 클라이언트, 세션 훅 연동<br>- MNIST 손글씨 입력, 학습, 챌린지 모드 UI/로직 개발<br>- 전역 BGM/SFX 컨트롤 및 스토리 효과음 적용                                                                                                  |
| 박지원 | Infra · Front-End  | - Docker, Nginx, GitLab CI/CD, 운영 배포 환경 구성<br>- Prometheus/Actuator 모니터링 및 배포 알림 시스템 구축<br>- RAG 스토리 화면, 캐릭터 배치, 전환 애니메이션 구현<br>- 공통 에셋, 스토리 대화창, RAG/Pet 연출 보정                                                                                                          |
| 오예지 | BackEnd · FrontEnd | - Spring Boot 백엔드 초기 구조, 공통 응답/예외 처리 기반 구축<br>- 로그인/회원가입/세션/CSRF/프로필 API 개발<br>- Pet 이미지 조회 및 S3 presigned URL 연동, MNIST 개인 가중치 저장 API 구현<br>- RAG 체험 페이지 구성, 실제 흐름 동기화, 오류/보상/대사창 UI 보정<br>- 플레이어 캐릭터 선택, TTS, 엔딩 및 스토리 화면 에셋 적용 |
| 이은지 | AI · Front-End     | - Pet 이미지 분류 데이터셋 구성 및 편향/다양성 학습 로직 구현<br>- MobileNet 기반 Pet 분류 엔진, 색상 가중치, 정확도 보정 개발<br>- Pet 라벨링/학습/회고 UI와 스토리-체험 모드 연결<br>- Pet 학습 결과 화면, 전환 효과, 에셋 최적화 및 webp 변환                                                                                |
| 최인호 | AI · Front-End     | - MNIST 기본 모델 학습, TF.js 변환, 개인 가중치 학습 구조 구현<br>- MNIST 데이터 증강, 학습 성능 최적화, 예측/정확도 개선<br>- MNIST 산성비 게임, 챌린지 UI, 스킵/홈/재진행 흐름 개발<br>- 포팅 매뉴얼, 시연 시나리오, 외부 서비스 문서 및 최종 발표 자료 작성                                                                  |

<br>

<a id="tech-stack"></a>

# 기술 스택

### Frontend

<div>
  <img src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black"/>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white"/>
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white"/>
  <img src="https://img.shields.io/badge/TensorFlow.js-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white"/>
</div>

### Backend

<div>
  <img src="https://img.shields.io/badge/Java_21-007396?style=for-the-badge&logo=openjdk&logoColor=white"/>
  <img src="https://img.shields.io/badge/Spring_Boot_3.5-6DB33F?style=for-the-badge&logo=springboot&logoColor=white"/>
  <img src="https://img.shields.io/badge/Spring_Security-6DB33F?style=for-the-badge&logo=springsecurity&logoColor=white"/>
  <img src="https://img.shields.io/badge/JPA-59666C?style=for-the-badge&logo=hibernate&logoColor=white"/>
</div>

### AI

<div>
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white"/>
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white"/>
  <img src="https://img.shields.io/badge/LangChain-1C3C3C?style=for-the-badge&logo=langchain&logoColor=white"/>
  <img src="https://img.shields.io/badge/OpenAI_API-412991?style=for-the-badge&logo=openai&logoColor=white"/>
</div>

### Database / Infra

<div>
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white"/>
  <img src="https://img.shields.io/badge/pgvector-4169E1?style=for-the-badge&logo=postgresql&logoColor=white"/>
  <img src="https://img.shields.io/badge/Redis-FF4438?style=for-the-badge&logo=redis&logoColor=white"/>
  <img src="https://img.shields.io/badge/AWS_S3-569A31?style=for-the-badge&logo=amazons3&logoColor=white"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white"/>
  <img src="https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white"/>
  <img src="https://img.shields.io/badge/GitLab_CI/CD-FC6D26?style=for-the-badge&logo=gitlab&logoColor=white"/>
</div>
