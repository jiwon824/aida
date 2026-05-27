# 아이다

아이다는 `frontend`, `backend`, `ai`로 구성되어 있습니다.

## 핵심 가치

AI 교육은 개념을 이해시키는 게 아니라, “틀리게 해보고 깨닫게 만드는 경험”을 주는 것
**1. AI는 틀릴 수 있다** → 맹신 금지

**2. 입력이 중요하다** → (프롬프트 / 데이터 / 라벨링)

**3. AI는 도구다** → 내가 잘 써야 한다

**4. 결과가 이상하면 이유가 있다** → 디버깅 사고

## 폴더 구조

```text
frontend/  React + Vite
backend/   Spring Boot
ai/        Python AI 서비스
deploy/    Docker Compose 분리 설정
infra/     nginx 등 인프라 설정
```

## 브랜치 전략

- `master` : 최종 배포
- `dev` : 통합 개발
- `fe-feat/기능명` : 프론트엔드 기능 개발
- `be-feat/기능명` : 백엔드 기능 개발
- `ai-feat/기능명` : AI 기능 개발

## 규칙

- 직접 push ❌ → MR(Merge Request)로만 병합
- feat/\* → dev → master 순서로만

## AI 작업 워크플로우

- UI 변경이 포함된 MR은 [docs/auto-mr-workflow.md](docs/auto-mr-workflow.md) 절차를 따른다.

## Docker 실행 방식

운영용과 로컬용 Compose를 분리했습니다.

### 로컬 개발용

Windows에서는 루트 실행파일로 프론트엔드, 백엔드, DB, Redis를 한 번에 올릴 수 있습니다.

```bat
start-local-fullstack.bat
```

실행 전 점검만 하려면 아래처럼 실행합니다.

```bat
start-local-fullstack.bat --check
```

직접 Docker Compose 명령을 사용할 수도 있습니다.

```bash
docker compose -f deploy/docker-compose.local.yml up --build -d
```

- `nginx`: `http://localhost`
- `postgres`: `localhost:5433`
- `redis`: `localhost:6379`
- k6 Smoke Test 실행 방법은 [perf/k6/README.md](perf/k6/README.md)를 참고합니다.
- backend는 `local` 프로필로 실행됩니다.
- 로컬에서도 S3 테스트가 필요하므로 루트 `.env`의 AWS 값이 사용됩니다.

### 운영용

```bash
docker compose -f deploy/docker-compose.prod.yml up --build -d
```

- 운영용 nginx 설정과 HTTPS 구성을 사용합니다.
- backend는 `prod` 프로필로 실행됩니다.
- 필수 환경변수가 없으면 실행되지 않도록 구성했습니다.
