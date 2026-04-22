# AIDA Backend

AIDA backend는 Java 21, Spring Boot 3.5, PostgreSQL, Redis, Flyway를 사용합니다.

## 기술 스택

- Java 21
- Spring Boot 3.5.13
- Gradle
- PostgreSQL 16
- Redis 7
- Spring Session
- Flyway
- SpringDoc OpenAPI

## 로컬 실행

```bash
# 1. backend 디렉터리로 이동
cd backend

# 2. PostgreSQL / Redis 실행
docker compose up -d

# 3. 로컬 환경변수 파일 준비
cp .env.example .env

# 4. 서버 실행
./gradlew bootRun
```

Windows PowerShell에서는 `cp` 대신 `Copy-Item .env.example .env`를 사용할 수 있습니다.

## 환경 설정

기본 설정은 `src/main/resources/application.properties`에서 관리합니다. 비밀값이나 로컬마다 달라지는 값은 backend 루트의 `.env`에서 관리합니다.

Spring Boot는 아래 순서의 파일을 optional 설정 소스로 읽습니다.

```properties
spring.config.import=optional:file:.env[.properties],optional:file:./backend/.env[.properties]
```

따라서 실행 위치가 `backend` 디렉터리이면 `.env`가 읽히고, repository root에서 실행하면 `./backend/.env`가 읽힙니다. `.env`는 shell script가 아니라 properties 형식으로 작성합니다.

```properties
AIDA_DB_URL=jdbc:postgresql://localhost:5433/aida
AIDA_DB_USERNAME=postgres
AIDA_DB_PASSWORD=1234
AIDA_REDIS_HOST=localhost
AIDA_REDIS_PORT=6379
```

`spring.profiles.active=local`은 사용하지 않습니다. `application-local.properties`는 더 이상 로드되지 않습니다.

## 주요 설정

- session store: `redis`
- session timeout: `30m`
- Swagger UI: `/swagger-ui.html`
- OpenAPI docs: `/api-docs`
- JPA ddl-auto: `validate`
- Flyway migration location: `classpath:db/migration`

## 프로젝트 구조

```text
src/main/java/com/ssafy/aida
├─ global
│  ├─ config
│  ├─ exception
│  ├─ health
│  └─ response
├─ domain
│  ├─ auth
│  ├─ user
│  ├─ character
│  └─ mnist
└─ AidaApplication.java
```

```text
src/main/resources
├─ application.properties
├─ db/
│  └─ migration/
├─ static/
└─ templates/
```

## Health Check

```http
GET /api/health
```

응답:

```text
ok
```

## Flyway Migration

새 migration 파일은 아래 형식을 사용합니다.

```text
VyyyyMMddHHmm__description.sql
```

예시:

```text
V202604202110__create_core_tables.sql
V202604202111__insert_default_characters.sql
```

## 주의 사항

- `.env`는 커밋하지 않습니다.
- `.env.example`은 새 환경변수가 추가될 때 같이 갱신합니다.
- Docker Compose의 PostgreSQL 포트와 `.env`의 `AIDA_DB_URL` 포트가 일치해야 합니다.
- DB 스키마 변경은 Flyway migration으로 관리하고, JPA `ddl-auto`는 `validate`를 유지합니다.
