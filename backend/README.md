# AIDA Backend

Spring Boot 3.5 기반 백엔드 서비스입니다. PostgreSQL, Redis, Flyway, Spring Session, SpringDoc OpenAPI를 사용합니다.

## 기술 스택

- Java 21
- Spring Boot 3.5.13
- Gradle
- PostgreSQL 16
- Redis 7
- Flyway
- Spring Session
- Spring Security
- SpringDoc OpenAPI
- Actuator
- Prometheus Metrics
- AWS S3 SDK

## 설정 파일

- `src/main/resources/application.properties`
  - 공통 설정
- `src/main/resources/application-local.properties`
  - 로컬 프로필 설정
- `src/main/resources/application-prod.properties`
  - 운영 프로필 설정
- `backend/.env.example`
  - 환경변수 예시

로컬에서 애플리케이션을 직접 실행할 때는 `.env` 또는 `backend/.env`를 읽습니다.

## 로컬 실행

### 1. Docker Compose로 전체 실행

아래 명령은 레포지토리 루트에서 실행합니다.

```bash
docker compose -f deploy/docker-compose.local.yml up --build -d
```

로컬 Compose 구성:

- `nginx`
- `backend` (`SPRING_PROFILES_ACTIVE=local`)
- `postgres`
- `redis`
- `prometheus`

접속 포트:

- Backend 내부 포트: `8080`
- Nginx: `http://localhost`
- PostgreSQL: `localhost:5433`
- Redis: `localhost:6379`
- Prometheus: `http://localhost:9090`

컨테이너 내부 연결 주소:

- PostgreSQL: `postgres:5432`
- Redis: `redis:6379`

### 2. Spring Boot만 직접 실행

`backend` 디렉터리에서 실행합니다.

```bash
./gradlew bootRun
```

이 경우 `application-local.properties` 기준으로 동작하며, `.env` 또는 `backend/.env`의 환경변수를 사용할 수 있습니다.

## 환경변수

기본 예시는 `backend/.env.example`에 있습니다.

### 공통

```properties
AIDA_DB_URL=jdbc:postgresql://127.0.0.1:5433/aida
AIDA_DB_USERNAME=postgres
AIDA_DB_PASSWORD=1234
AIDA_REDIS_HOST=localhost
AIDA_REDIS_PORT=6379
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=ap-northeast-2
AWS_S3_BUCKET=
AWS_PRESIGNED_URL_EXPIRATION_SECONDS=600
```

설명:

- 로컬 앱 직접 실행 시 `AIDA_DB_URL`, `AIDA_REDIS_HOST` 등으로 외부 DB/Redis 주소를 지정합니다.
- 로컬 Docker Compose에서는 backend 컨테이너에 DB/Redis 관련 값이 이미 주입됩니다.
- S3를 사용하는 기능을 테스트하려면 AWS 관련 값을 채워야 합니다.

### 운영 배포 시 추가

운영 Compose는 아래 값도 사용합니다.

```properties
GITLAB_WEBHOOK_SECRET=
DISCORD_WEBHOOK_URL=
```

## 운영 실행

아래 명령은 레포지토리 루트에서 실행합니다.

```bash
docker compose --env-file .env -f deploy/docker-compose.prod.yml up --build -d
docker compose --env-file .env -f deploy/docker-compose.prod.yml down
```

운영 Compose 구성:

- `nginx`
- `certbot`
- `backend` (`SPRING_PROFILES_ACTIVE=prod`)
- `postgres`
- `redis`
- `prometheus`
- `discord-notifier`

운영 메모:

- `application-prod.properties`는 DB, Redis, AWS 설정을 환경변수로 주입받습니다.
- `postgres`는 호스트의 `127.0.0.1:5432`로 바인딩됩니다.
- `prometheus`는 호스트의 `127.0.0.1:9090`로 바인딩됩니다.
- `nginx`는 `infra/nginx/nginx.prod.conf`를 사용합니다.
- `discord-notifier`는 GitLab webhook을 Discord로 전달할 때 사용합니다.

## 관련 인프라 파일

- 로컬 Compose: `deploy/docker-compose.local.yml`
- 운영 Compose: `deploy/docker-compose.prod.yml`
- 로컬 nginx 설정: `infra/nginx/nginx.local.conf`
- 운영 nginx 설정: `infra/nginx/nginx.prod.conf`

## 주요 엔드포인트

- Swagger UI: `/swagger-ui.html`
- OpenAPI docs: `/api-docs`
- API health: `/api/health`
- Actuator health: `/actuator/health`
- Actuator info: `/actuator/info`
- Actuator prometheus: `/actuator/prometheus`

## 참고

- 세션은 Redis 기반으로 저장합니다.
- 운영 프로필에서는 세션 쿠키 `secure=true`가 적용됩니다.
- 로컬 프로필에서는 세션 쿠키 `secure=false`가 적용됩니다.
