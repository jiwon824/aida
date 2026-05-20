# PET 로컬 DB 데이터 전달 가이드 (bash)

목적: 내 로컬 DB의 PET 관련 테이블 데이터를 다른 팀원 로컬 DB로 안전하게 옮긴다.

대상 테이블:
- `public.pet_dataset_images`
- `public.pet_image_embeddings` (환경에 따라 `pet_image_imbeddings` 오타 테이블일 수 있음)

---

## 0) 전제 조건

- 양쪽 모두 PostgreSQL 실행 중
- 양쪽 모두 `docker compose`로 로컬 DB 컨테이너 접근 가능
- 아래 예시는 저장소 루트(`S14P31D105`) 기준
- 모든 명령어는 `bash` 기준

```bash
cd ~/Desktop/S14P31D105
```

---

## 1) (보내는 사람) 테이블명 확인

먼저 실제 테이블명이 `embeddings`인지 `imbeddings`인지 확인한다.

```bash
docker compose -f deploy/docker-compose.local.yml exec -T postgres \
  psql -U postgres -d aida -c "\dt public.pet_*"
```

또는 정확히 3개 후보만 확인:

```bash
docker compose -f deploy/docker-compose.local.yml exec -T postgres \
  psql -U postgres -d aida -c "SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename IN ('pet_dataset_images','pet_image_embeddings','pet_image_imbeddings');"
```

---

## 2) (보내는 사람) 덤프 생성

### 2-1. `pet_image_embeddings`인 경우

```bash
docker compose -f deploy/docker-compose.local.yml exec -T postgres \
  pg_dump -U postgres -d aida -Fc \
  -t public.pet_dataset_images \
  -t public.pet_image_embeddings \
  > pet_tables_partial.dump
```

### 2-2. `pet_image_imbeddings`인 경우(오타 스키마)

```bash
docker compose -f deploy/docker-compose.local.yml exec -T postgres \
  pg_dump -U postgres -d aida -Fc \
  -t public.pet_dataset_images \
  -t public.pet_image_imbeddings \
  > pet_tables_partial.dump
```

덤프 파일 확인:

```bash
ls -lh pet_tables_partial.dump
```

---

## 3) 덤프 파일 전달

아래 중 편한 방법 1개 사용:

### 3-1. 같은 네트워크/SSH 가능 시 `scp`

```bash
scp ./pet_tables_partial.dump <TEAMMATE_USER>@<TEAMMATE_HOST>:~/pet_tables_partial.dump
```

### 3-2. 메신저/드라이브로 파일 전달

- `pet_tables_partial.dump` 파일을 그대로 공유
- 받는 사람은 홈 디렉터리(`~/pet_tables_partial.dump`)에 저장

---

## 4) (받는 사람) 사전 백업 (강력 권장)

받는 사람 DB 기존 데이터 백업:

### 4-1. `pet_image_embeddings`인 경우

```bash
docker compose -f deploy/docker-compose.local.yml exec -T postgres \
  pg_dump -U postgres -d aida -Fc \
  -t public.pet_dataset_images \
  -t public.pet_image_embeddings \
  > backup_before_import.dump
```

### 4-2. `pet_image_imbeddings`인 경우

```bash
docker compose -f deploy/docker-compose.local.yml exec -T postgres \
  pg_dump -U postgres -d aida -Fc \
  -t public.pet_dataset_images \
  -t public.pet_image_imbeddings \
  > backup_before_import.dump
```

---

## 5) (받는 사람) 기존 데이터 비우기

### 5-1. `pet_image_embeddings`인 경우

```bash
docker compose -f deploy/docker-compose.local.yml exec -T postgres \
  psql -U postgres -d aida -c "TRUNCATE TABLE public.pet_image_embeddings, public.pet_dataset_images RESTART IDENTITY CASCADE;"
```

### 5-2. `pet_image_imbeddings`인 경우

```bash
docker compose -f deploy/docker-compose.local.yml exec -T postgres \
  psql -U postgres -d aida -c "TRUNCATE TABLE public.pet_image_imbeddings, public.pet_dataset_images RESTART IDENTITY CASCADE;"
```

---

## 6) (받는 사람) 덤프 import

```bash
cat ~/pet_tables_partial.dump | \
  docker compose -f deploy/docker-compose.local.yml exec -T postgres \
  pg_restore -U postgres -d aida --no-owner --no-privileges --data-only
```

참고:
- 위 방식은 컨테이너 내부 `docker cp` 없이 바로 복원 가능
- FK 순서 문제로 실패하면 테이블별 restore로 분리 실행

---

## 7) (받는 사람) 검증

### 7-1. row count 확인

```bash
docker compose -f deploy/docker-compose.local.yml exec -T postgres \
  psql -U postgres -d aida -c "SELECT COUNT(*) AS pet_dataset_images_count FROM public.pet_dataset_images;"
```

`pet_image_embeddings`인 경우:

```bash
docker compose -f deploy/docker-compose.local.yml exec -T postgres \
  psql -U postgres -d aida -c "SELECT COUNT(*) AS pet_image_embeddings_count FROM public.pet_image_embeddings;"
```

`pet_image_imbeddings`인 경우:

```bash
docker compose -f deploy/docker-compose.local.yml exec -T postgres \
  psql -U postgres -d aida -c "SELECT COUNT(*) AS pet_image_imbeddings_count FROM public.pet_image_imbeddings;"
```

### 7-2. 샘플 데이터 확인

```bash
docker compose -f deploy/docker-compose.local.yml exec -T postgres \
  psql -U postgres -d aida -c "SELECT id, split_key, group_key, image_key FROM public.pet_dataset_images ORDER BY id DESC LIMIT 5;"
```

---

## 8) 롤백 (문제 발생 시)

백업 파일로 복원:

```bash
cat ./backup_before_import.dump | \
  docker compose -f deploy/docker-compose.local.yml exec -T postgres \
  pg_restore -U postgres -d aida --no-owner --no-privileges --clean --if-exists
```

---

## 9) 빠른 체크리스트

- [ ] 보내는 사람: 실제 테이블명 확인 (`embeddings` vs `imbeddings`)
- [ ] 보내는 사람: `pet_tables_partial.dump` 생성 완료
- [ ] 받는 사람: `backup_before_import.dump` 백업 완료
- [ ] 받는 사람: TRUNCATE 후 import 완료
- [ ] 받는 사람: row count/샘플 조회 검증 완료
