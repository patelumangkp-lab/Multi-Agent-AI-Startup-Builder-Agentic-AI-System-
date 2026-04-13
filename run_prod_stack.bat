@echo off
echo ===================================================
echo   AGI Startup OS - Production Stack Deployer
echo ===================================================

echo [1/3] Tearing down stale containers...
docker-compose down -v

echo [2/3] Building fresh container images...
docker-compose build --no-cache

echo [3/3] Launching production stack (Postgres, Redis, Backend, Frontend)...
docker-compose up -d

echo ===================================================
echo Deployment successful!
echo.
echo - Frontend is available at: http://localhost:3000
echo - Backend API is available at: http://localhost:8000
echo - PostgreSQL is bound to port 5432
echo - Redis is bound to port 6379
echo.
echo To view logs, run: docker-compose logs -f
echo To stop services, run: docker-compose down
echo ===================================================
pause
