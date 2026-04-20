# AIDA Backend

AIDA 프로젝트의 백엔드 서버입니다.

현재 백엔드는 인증/세션, 사용자 프로필, 캐릭터 조회, MNIST 개인 가중치 저장 기능을 위한 기본 환경과 스키마를 구성한 상태입니다.

## 기술 스택

- **언어 / 프레임워크**: Java 21 + Spring Boot 3.5.13
- **빌드 도구**: Gradle
- **DB**: PostgreSQL 16
- **세션 / 캐시**: Redis 7 + Spring Session
- **DB 마이그레이션**: Flyway
- **API 문서화**: SpringDoc OpenAPI (Swagger)

## 실행 방법

```bash
# 1. Docker 기반 인프라 실행
docker compose up -d

# 2. 로컬 설정 파일 준비
# src/main/resources/application-local.properties.example
# -> src/main/resources/application-local.properties 로 복사 후 사용

# 3. 서버 실행
./gradlew bootRun
```

## 로컬 설정 파일

`application-local.properties`는 Git 관리 대상이 아닙니다.

예시 파일을 복사해서 사용합니다.

```bash
src/main/resources/application-local.properties.example
-> src/main/resources/application-local.properties
```

현재 로컬 실행 기준 PostgreSQL은 `5433`, Redis는 `6379` 포트를 사용합니다.

## 주요 설정

- active profile: `local`
- session store: `redis`
- session timeout: `30m`
- Swagger:
  - `/swagger-ui.html`
  - `/api-docs`

## 디렉터리 구조

```bash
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

```bash
src/main/resources
├─ application.properties
├─ application-local.properties.example
├─ db/
│  └─ migration/
└─ static/
```

## 현재 구성된 항목

- Spring Boot 프로젝트 초기 세팅
- Docker Compose 기반 PostgreSQL / Redis 로컬 환경
- `application.properties` / `application-local.properties` 분리
- `/api/health` 엔드포인트
- Flyway 초기 migration
  - `users`
  - `characters`
  - `mnist_personal_weights`
- 기본 캐릭터 seed 데이터 2건
  - `rabbit`
  - `bear`

## 헬스 체크

서버 상태 확인용 엔드포인트:

```http
GET /api/health
```

응답:

```text
ok
```

## Flyway migration 규칙

팀에서 사용하는 migration 파일명 규칙:

```bash
VyyyyMMddHHmm__description.sql
```

예:

```bash
V202604202110__create_core_tables.sql
V202604202111__insert_default_characters.sql
```

## 주의 사항

- `application-local.properties`는 커밋하지 않습니다.
- 로컬 PostgreSQL이 이미 `5432` 포트를 사용 중일 수 있어, Docker PostgreSQL은 `5433` 포트를 사용합니다.
- DB 스키마 변경은 Flyway migration으로 관리하고, JPA `ddl-auto`는 `validate`를 유지합니다.
