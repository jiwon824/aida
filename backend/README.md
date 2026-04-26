# AIDA Backend

Spring Boot 3.5, PostgreSQL, Redis, Flyway 기반 백엔드입니다.

## 기술 스택

- Java 21
- Spring Boot 3.5.13
- Gradle
- PostgreSQL 16
- Redis 7
- Flyway
- Spring Session
- SpringDoc OpenAPI

## 설정 구조

백엔드 설정은 공통/로컬/운영으로 분리했습니다.

- `src/main/resources/application.properties`
  - 공통 설정
- `src/main/resources/application-local.properties`
  - 로컬 실행용 설정
- `src/main/resources/application-prod.properties`
  - 운영 실행용 설정

## 로컬 Docker 실행

루트에서 실행합니다.

```bash
docker compose -f deploy/docker-compose.local.yml up --build -d
```

로컬 Compose 기준:

- backend 프로필: `local`
- PostgreSQL: `localhost:5433`
- Redis: `localhost:6379`
- 내부 Docker 네트워크에서는 `postgres:5432`, `redis:6379` 사용

## 환경변수

루트 `.env` 파일을 사용합니다.

필수 항목:

```properties
AIDA_DB_URL=jdbc:postgresql://127.0.0.1:5433/aida
AIDA_DB_USERNAME=postgres
AIDA_DB_PASSWORD=...
AIDA_REDIS_HOST=localhost
AIDA_REDIS_PORT=6379
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=ap-northeast-2
AWS_S3_BUCKET=...
```

설명:

- 로컬에서 Spring Boot를 직접 띄울 때는 `.env`의 `AIDA_DB_URL`과 `AIDA_REDIS_HOST`를 사용합니다.
- 로컬 Docker Compose로 backend를 띄울 때는 Compose 내부 환경변수가 우선 적용됩니다.
- 로컬에서도 S3 테스트가 필요하므로 AWS 값은 비워두면 안 됩니다.

## 운영 Docker 실행

```bash
# 실행
docker compose --env-file .env -f deploy/docker-compose.prod.yml up --build -d
# 종료
docker compose --env-file .env -f deploy/docker-compose.prod.yml down
```

운영 Compose 기준:

- backend 프로필: `prod`
- `application-prod.properties`에서 DB/Redis/AWS 값을 환경변수로 직접 받습니다.
- 운영용 nginx 설정과 인증서 볼륨을 사용합니다.

## 주요 변경 사항

- 운영용과 로컬용 Compose 분리
- nginx 설정을 `infra/nginx/nginx.local.conf`, `infra/nginx/nginx.prod.conf`로 분리
- backend 프로필을 `local`, `prod`로 분리
- 로컬 Docker 기동 시 `application-local.properties`가 이미지에 포함되도록 수정
- 로컬 S3 테스트를 위해 Compose가 루트 `.env`의 AWS 값을 사용하도록 정리

## 확인 포인트

- Swagger UI: `/swagger-ui.html`
- OpenAPI docs: `/api-docs`
- Health endpoint: `/api/health`
