# k6 스모크 테스트

## 목적

로컬 Docker 스택의 실제 진입점인 `http://localhost/api/health`가 정상 응답하는지 확인합니다.

k6는 Docker 컨테이너 내부에서 실행되므로, 스크립트 기본 `BASE_URL`은 호스트 접근용 주소인 `http://host.docker.internal`을 사용합니다.

## 주소 구분

- 브라우저 또는 `curl.exe`에서 확인할 때: `http://localhost/api/health`
- Docker k6 컨테이너에서 호출할 때: `http://host.docker.internal/api/health`

## 선행 조건

아래 명령은 프로젝트 루트 `S14P31D105/`에서 실행합니다.

```powershell
docker compose -f deploy/docker-compose.local.yml up --build -d
```

호스트에서 헬스 체크가 `200`인지 먼저 확인합니다.

```powershell
curl.exe -i http://localhost/api/health
```

`/api/health`는 인증 없이 열려 있어야 하며, 로컬 nginx는 `/api/*` 요청을 backend로 프록시해야 합니다.

## 실행

아래 명령은 프로젝트 루트 `S14P31D105/`에서 실행합니다.

```powershell
docker run --rm -v "${PWD}/perf/k6:/scripts" grafana/k6 run /scripts/smoke-test.js
```

필요하면 `BASE_URL`을 명시합니다.

```powershell
docker run --rm -e BASE_URL=http://host.docker.internal -v "${PWD}/perf/k6:/scripts" grafana/k6 run /scripts/smoke-test.js
```

Light Load Test는 같은 방식으로 별도 스크립트를 실행합니다.

```powershell
docker run --rm -v "${PWD}/perf/k6:/scripts" grafana/k6 run /scripts/light-load-test.js
```

## 통과 기준

- 총 5회 요청
- 모든 요청이 HTTP 200을 반환
- `checks` 100%
- `http_req_failed` 0%
- `http_req_duration` p95 < 500ms

로컬 환경 편차가 큰 경우 임계값은 `p(95)<1000`으로 완화할 수 있습니다.

## 문제 해결

- `curl.exe -i http://localhost/api/health`가 호스트에서 `200`을 반환하는지 확인합니다.
- nginx가 `/api/*`를 backend로 프록시하는지 확인합니다.
- Spring Security에서 `GET /api/health`가 인증 없이 허용되는지 확인합니다.
- Docker Desktop 환경에서 `host.docker.internal`에 접근 가능한지 확인합니다.
