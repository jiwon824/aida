@echo off
chcp 65001 >nul
title AI-da Local Fullstack Launcher

set "ROOT=%~dp0"
set "BACKEND_DIR=%ROOT%backend"
set "FRONTEND_DIR=%ROOT%frontend"
set "ROOT_ENV=%ROOT%.env"
set "BACKEND_ENV=%BACKEND_DIR%\.env"
set "FRONTEND_ENV_EXAMPLE=%FRONTEND_DIR%\.env.example"
set "FRONTEND_ENV=%FRONTEND_DIR%\.env"
set "COMPOSE_LOCAL=%ROOT%deploy\docker-compose.local.yml"
set "PG_CONTAINER=aida-postgres-local"
set "REDIS_CONTAINER=aida-redis-local"

echo.
echo  ========================================
echo   AI-da Local Fullstack Launcher
echo  ========================================
echo.

if exist "%COMPOSE_LOCAL%" goto compose_mode

set "PATH=C:\nvm4w\nodejs;%APPDATA%\npm;%PATH%"

where docker >nul 2>&1 || goto missing_docker
where java >nul 2>&1 || goto missing_java
where node >nul 2>&1 || goto missing_node
where pnpm >nul 2>&1 || goto missing_pnpm

if not exist "%BACKEND_DIR%\gradlew.bat" goto missing_gradle
if not exist "%BACKEND_ENV%" goto missing_backend_env

for /f "usebackq eol=# tokens=1,* delims==" %%A in ("%BACKEND_ENV%") do (
    if not "%%A"=="" set "%%A=%%B"
)

if "%AIDA_DB_URL%"=="" set "AIDA_DB_URL=jdbc:postgresql://127.0.0.1:5433/aida"
if "%AIDA_DB_USERNAME%"=="" set "AIDA_DB_USERNAME=postgres"
if "%AIDA_DB_PASSWORD%"=="" set "AIDA_DB_PASSWORD=1234"
if "%AIDA_REDIS_HOST%"=="" set "AIDA_REDIS_HOST=localhost"
if "%AIDA_REDIS_PORT%"=="" set "AIDA_REDIS_PORT=6379"

for /f "tokens=4 delims=:" %%P in ("%AIDA_DB_URL%") do for /f "tokens=1 delims=/" %%Q in ("%%P") do set "AIDA_DB_PORT=%%Q"
if "%AIDA_DB_PORT%"=="" set "AIDA_DB_PORT=5433"

if not exist "%FRONTEND_ENV%" (
    if exist "%FRONTEND_ENV_EXAMPLE%" (
        copy "%FRONTEND_ENV_EXAMPLE%" "%FRONTEND_ENV%" >nul
        echo [env] frontend\.env created from frontend\.env.example
    )
)

echo [check] Backend DB: localhost:%AIDA_DB_PORT% / database aida
echo [check] Redis: localhost:%AIDA_REDIS_PORT%
echo [check] Backend API: http://127.0.0.1:8080/api/health
echo [check] Frontend: http://127.0.0.1:5173/

if "%AWS_ACCESS_KEY_ID%"=="" goto aws_warning
if "%AWS_SECRET_ACCESS_KEY%"=="" goto aws_warning
if "%AWS_S3_BUCKET%"=="" goto aws_warning
goto after_aws_warning

:aws_warning
echo.
echo [warn] backend\.env is missing one or more AWS/S3 keys.
echo [warn] Auth, profile, DB-backed screens can run, but Pet image presigned URLs may fail.
echo [warn] The updated key names are in the Notion .env page. Do not commit secrets.
echo.
if /i "%~1"=="--check" goto check_done
choice /c YN /n /m "Continue without full Pet S3 support? [Y/N] "
if errorlevel 2 exit /b 1

:after_aws_warning
if /i "%~1"=="--check" goto check_done

docker info >nul 2>&1 || goto docker_not_running

echo.
echo [1/4] Starting PostgreSQL container...
docker ps -a --format "{{.Names}}" | findstr /x "%PG_CONTAINER%" >nul 2>&1
if errorlevel 1 (
    docker run -d --name "%PG_CONTAINER%" -e POSTGRES_DB=aida -e POSTGRES_USER="%AIDA_DB_USERNAME%" -e POSTGRES_PASSWORD="%AIDA_DB_PASSWORD%" -p %AIDA_DB_PORT%:5432 pgvector/pgvector:pg16 >nul || goto postgres_failed
) else (
    docker start "%PG_CONTAINER%" >nul || goto postgres_failed
)

for /l %%I in (1,1,30) do (
    docker exec "%PG_CONTAINER%" pg_isready -U "%AIDA_DB_USERNAME%" -d aida >nul 2>&1 && goto postgres_ready
    timeout /t 2 /nobreak >nul
)
goto postgres_timeout

:postgres_ready
echo [ok] PostgreSQL is ready.

echo.
echo [2/4] Starting Redis container...
docker ps -a --format "{{.Names}}" | findstr /x "%REDIS_CONTAINER%" >nul 2>&1
if errorlevel 1 (
    docker run -d --name "%REDIS_CONTAINER%" -p %AIDA_REDIS_PORT%:6379 redis:7-alpine >nul || goto redis_failed
) else (
    docker start "%REDIS_CONTAINER%" >nul || goto redis_failed
)

for /l %%I in (1,1,20) do (
    docker exec "%REDIS_CONTAINER%" redis-cli ping >nul 2>&1 && goto redis_ready
    timeout /t 1 /nobreak >nul
)
goto redis_timeout

:redis_ready
echo [ok] Redis is ready.

echo.
echo [3/4] Opening backend server window...
start "AI-da Backend :8080" cmd /k "cd /d ""%BACKEND_DIR%"" && call gradlew.bat bootRun"

echo [4/4] Opening frontend server window...
start "AI-da Frontend :5173" cmd /k "cd /d ""%FRONTEND_DIR%"" && if not exist node_modules (call pnpm install) && call pnpm dev -- --host 127.0.0.1"

echo.
echo Servers are starting in separate windows.
echo Frontend URL: http://127.0.0.1:5173/
echo Backend health: http://127.0.0.1:8080/api/health
echo.
start "" "http://127.0.0.1:5173/"
exit /b 0

:compose_mode
where docker >nul 2>&1 || goto missing_docker

if /i "%~1"=="--check" goto compose_check_env

if not exist "%ROOT_ENV%" (
    if exist "%BACKEND_ENV%" (
        copy "%BACKEND_ENV%" "%ROOT_ENV%" >nul
        echo [env] .env created from backend\.env for local Docker Compose.
    ) else (
        goto missing_root_env
    )
)

for /f "usebackq eol=# tokens=1,* delims==" %%A in ("%ROOT_ENV%") do (
    if not "%%A"=="" set "%%A=%%B"
)

goto compose_print_check

:compose_check_env
if not exist "%ROOT_ENV%" (
    if not exist "%BACKEND_ENV%" goto missing_root_env
    echo [warn] .env was not found. Normal run can create it from backend\.env.
)
if exist "%ROOT_ENV%" (
    for /f "usebackq eol=# tokens=1,* delims==" %%A in ("%ROOT_ENV%") do (
        if not "%%A"=="" set "%%A=%%B"
    )
) else if exist "%BACKEND_ENV%" (
    for /f "usebackq eol=# tokens=1,* delims==" %%A in ("%BACKEND_ENV%") do (
        if not "%%A"=="" set "%%A=%%B"
    )
)

:compose_print_check

echo [check] Mode: Docker Compose local fullstack
echo [check] Compose file: deploy\docker-compose.local.yml
echo [check] Frontend URL: http://127.0.0.1/
echo [check] API health: http://127.0.0.1/api/health

if "%AWS_ACCESS_KEY_ID%"=="" goto compose_aws_warning
if "%AWS_SECRET_ACCESS_KEY%"=="" goto compose_aws_warning
if "%AWS_S3_BUCKET%"=="" goto compose_aws_warning
goto compose_after_aws_warning

:compose_aws_warning
echo.
echo [warn] .env is missing one or more AWS/S3 keys.
echo [warn] Auth, profile, DB-backed screens can run, but Pet image presigned URLs may fail.
echo [warn] The updated key names are in the Notion .env page. Do not commit secrets.
echo.
if /i "%~1"=="--check" goto compose_check_done
choice /c YN /n /m "Continue without full Pet S3 support? [Y/N] "
if errorlevel 2 exit /b 1

:compose_after_aws_warning
if /i "%~1"=="--check" goto compose_check_done

docker info >nul 2>&1 || goto docker_not_running

echo.
echo [1/2] Starting local Docker Compose stack...
docker compose -f "%COMPOSE_LOCAL%" up --build -d || goto compose_failed

echo.
echo [2/2] Local fullstack is starting.
echo Frontend URL: http://127.0.0.1/
echo API health: http://127.0.0.1/api/health
echo.
start "" "http://127.0.0.1/"
exit /b 0

:compose_check_done
echo [ok] Launcher preflight completed. No servers were started.
exit /b 0

:check_done
echo [ok] Launcher preflight completed. No servers were started.
exit /b 0

:missing_docker
echo [error] Docker CLI was not found. Install Docker Desktop first.
exit /b 1

:missing_java
echo [error] Java was not found. Install Java 21 first.
exit /b 1

:missing_node
echo [error] Node.js was not found. Install Node.js first.
exit /b 1

:missing_pnpm
echo [error] pnpm was not found. Run: corepack enable
exit /b 1

:missing_gradle
echo [error] backend\gradlew.bat was not found.
exit /b 1

:missing_backend_env
echo [error] backend\.env was not found.
echo Create backend\.env from the Notion .env page or backend\.env.example before running this file.
exit /b 1

:missing_root_env
echo [error] .env was not found.
echo Create .env from the Notion .env page or keep backend\.env available so this launcher can copy it.
exit /b 1

:docker_not_running
echo [error] Docker is installed but not running. Start Docker Desktop and run this file again.
exit /b 1

:postgres_failed
echo [error] Failed to start PostgreSQL container.
exit /b 1

:postgres_timeout
echo [error] PostgreSQL did not become ready in time.
exit /b 1

:redis_failed
echo [error] Failed to start Redis container.
exit /b 1

:redis_timeout
echo [error] Redis did not become ready in time.
exit /b 1

:compose_failed
echo [error] Failed to start the local Docker Compose stack.
exit /b 1