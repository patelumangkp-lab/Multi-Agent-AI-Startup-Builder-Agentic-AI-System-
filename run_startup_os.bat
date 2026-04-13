@echo off
echo ===================================================
echo Starting AI Startup OS 
echo ===================================================

echo [1/2] Starting 3D Frontend Server...
cd frontend
start cmd /k "npm install && npm run dev"
cd ..

echo [2/2] Starting Backend AI Engine...
cd backend
if exist venv\Scripts\activate.bat (
    call venv\Scripts\activate.bat
)
start cmd /k "pip install -r requirements.txt && uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

echo.
echo All servers are starting in separate windows.
echo Please wait a few seconds, then go to: http://localhost:3000
echo ===================================================
pause
