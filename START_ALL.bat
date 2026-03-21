@echo off
REM Startup script for Interview AI - Backend Services
REM This script starts all required services for development

echo.
echo ====================================
echo   Interview AI - Backend Startup
echo ====================================
echo.

REM Check if running as admin
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: Run as Administrator for best results
    echo.
)

echo Starting services...
echo.

REM Create separate terminals for each service
echo [1/3] Starting Node Backend (Port 5000)...
start "Node Backend" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak

echo [2/3] Starting Frontend (Port 5173)...
start "Frontend" cmd /k "npm run dev"
timeout /t 3 /nobreak

echo [3/3] Starting Python Backend (Port 8000)...
start "Python Backend" cmd /k "cd python_backend && python -m uvicorn main:app --reload --port 8000"

echo.
echo ====================================
echo   All services started!
echo ====================================
echo.
echo Frontend:     http://localhost:5173
echo Node Backend: http://localhost:5000
echo Python API:   http://localhost:8000
echo.
echo Questions DB: sqlite (python_backend/interview.db)
echo Total Questions: 35 (seeded + dynamically generated)
echo.
echo Press Ctrl+C in any terminal to stop that service
echo.
pause
