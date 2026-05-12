@echo off
chcp 65001 >nul
title AI-da Real PET Local Fullstack Launcher

set "ROOT=%~dp0"
set "ROOT_ENV=%ROOT%.env"
set "COMPOSE_LOCAL=%ROOT%deploy\docker-compose.local.yml"
set "PET_EMBEDDING_IMAGE=aida-pet-embeddings:local"
set "PET_EMBEDDING_DOCKERFILE=%ROOT%deploy\pet-embeddings.Dockerfile"
set "PG_CONTAINER=deploy-postgres-1"
set "COMPOSE_NETWORK=deploy_default"

echo.
echo  ========================================
echo   AI-da Real PET Local Fullstack Launcher
echo  ========================================
echo.

where docker >nul 2>&1 || goto missing_docker
if not exist "%COMPOSE_LOCAL%" goto missing_compose
if not exist "%ROOT_ENV%" goto missing_root_env

for /f "usebackq eol=# tokens=1,* delims==" %%A in ("%ROOT_ENV%") do (
    if not "%%A"=="" set "%%A=%%B"
)

if "%AWS_ACCESS_KEY_ID%"=="" goto missing_aws
if "%AWS_SECRET_ACCESS_KEY%"=="" goto missing_aws
if "%AWS_S3_BUCKET%"=="" goto missing_aws
if "%AIDA_DB_PASSWORD%"=="" goto missing_db_password

if /i "%~1"=="--check" goto check_only

docker info >nul 2>&1 || goto docker_not_running

echo [1/7] Starting Docker Compose local fullstack...
docker compose --env-file "%ROOT_ENV%" -f "%COMPOSE_LOCAL%" up --build -d || goto compose_failed

echo.
echo [2/7] Waiting for PostgreSQL container...
for /l %%I in (1,1,60) do (
    docker exec "%PG_CONTAINER%" pg_isready -U postgres -d aida >nul 2>&1 && goto postgres_ready
    timeout /t 2 /nobreak >nul
)
goto postgres_timeout

:postgres_ready
echo [ok] PostgreSQL is ready.

echo.
echo [3/7] Importing PET S3 metadata into local DB...
call :find_python
%PY_CMD% "%ROOT%backend\scripts\import_pet_s3_metadata_v2.py" --env-file "%ROOT_ENV%" --layout all_22 --execute-docker-container "%PG_CONTAINER%" || goto metadata_failed

echo.
echo [4/7] Building PET MobileNet embedding runner image...
docker build -f "%PET_EMBEDDING_DOCKERFILE%" -t "%PET_EMBEDDING_IMAGE%" "%ROOT%" || goto embedding_image_failed

echo.
echo [5/7] Generating REAL MobileNet embeddings from S3 images...
docker network inspect "%COMPOSE_NETWORK%" >nul 2>&1 || goto missing_compose_network
docker run --rm ^
  --network "%COMPOSE_NETWORK%" ^
  --env-file "%ROOT_ENV%" ^
  -e AIDA_DB_URL=jdbc:postgresql://postgres:5432/aida ^
  -e AIDA_DB_USERNAME=postgres ^
  -v "%ROOT%:/work" ^
  -w /work ^
  "%PET_EMBEDDING_IMAGE%" ^
  python backend/scripts/generate_pet_embeddings.py ^
    --env-file .env ^
    --source-types R1_COCOSSD R2_TRAIN1_WEBP R2_TRAIN2_WEBP TEST_WEBP ^
    --augment-types none flip_lr rotate_p15 rotate_m15 ^
    --model-name mobilenet_v2 ^
    --model-version 2.1.1 ^
    --preprocess-profile default_224 ^
    --batch-size 25 ^
    --fail-on-error || goto embedding_failed

echo.
echo [6/7] Disabling local mock embeddings so the app uses real MobileNet rows...
docker exec "%PG_CONTAINER%" psql -U postgres -d aida -P pager=off -c "UPDATE pet_image_embeddings SET is_active = FALSE WHERE model_name = 'local_mock_mobilenet_v2'; SELECT model_name, model_version, is_active, count(*) FROM pet_image_embeddings GROUP BY model_name, model_version, is_active ORDER BY model_name, model_version, is_active;" || goto db_finalize_failed

echo.
echo [7/7] Real PET local environment is ready.
echo Frontend URL: http://localhost/story/pet/intro
echo API health: http://localhost/api/health
echo.
start "" "http://localhost/story/pet/intro"
exit /b 0

:check_only
echo [check] Docker CLI found.
echo [check] Compose file: deploy\docker-compose.local.yml
echo [check] Embedding runner Dockerfile: deploy\pet-embeddings.Dockerfile
echo [check] Frontend URL after run: http://localhost/story/pet/intro
echo [check] This launcher uses REAL MobileNet embeddings, not --mock-embedding.
echo [ok] Preflight completed. No servers were started.
exit /b 0

:find_python
where py >nul 2>&1
if not errorlevel 1 (
    py -3.12 --version >nul 2>&1
    if not errorlevel 1 (
        set "PY_CMD=py -3.12"
        exit /b 0
    )
)
where python >nul 2>&1 || goto missing_python
set "PY_CMD=python"
exit /b 0

:missing_docker
echo [error] Docker CLI was not found. Install Docker Desktop first.
exit /b 1

:missing_python
echo [error] Python was not found. Install Python 3.12 or enable the py launcher.
exit /b 1

:missing_compose
echo [error] deploy\docker-compose.local.yml was not found.
exit /b 1

:missing_root_env
echo [error] .env was not found. Create S14P31D105\.env from the Notion env page first.
exit /b 1

:missing_aws
echo [error] .env is missing AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, or AWS_S3_BUCKET.
echo Real PET embeddings require S3 access to download the source images.
exit /b 1

:missing_db_password
echo [error] .env is missing AIDA_DB_PASSWORD.
exit /b 1

:docker_not_running
echo [error] Docker is installed but not running. Start Docker Desktop and run this file again.
exit /b 1

:compose_failed
echo [error] Failed to start the local Docker Compose stack.
exit /b 1

:postgres_timeout
echo [error] PostgreSQL did not become ready in time.
exit /b 1

:metadata_failed
echo [error] PET metadata import failed.
exit /b 1

:embedding_image_failed
echo [error] Failed to build the PET embedding runner image.
exit /b 1

:missing_compose_network
echo [error] Docker network deploy_default was not found after compose startup.
exit /b 1

:embedding_failed
echo [error] Real MobileNet embedding generation failed. Mock embeddings were not promoted.
exit /b 1

:db_finalize_failed
echo [error] Failed to disable mock embeddings or print embedding counts.
exit /b 1
