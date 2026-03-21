@echo off
REM Start Python Backend Only

echo.
echo ====================================
echo   Starting Python Backend
echo ====================================
echo.

cd python_backend

REM Check if database needs seeding
python -c "from database import SessionLocal; from models import QuestionBank; db = SessionLocal(); count = db.query(QuestionBank).count(); print(f'Questions in DB: {count}'); db.close()" 2>/dev/null
if %errorlevel% neq 0 (
    echo.
    echo Seeding initial questions...
    python seed_questions_db.py
    echo.
)

echo.
echo Starting FastAPI server on http://localhost:8000
echo.
echo Available Endpoints:
echo   - GET  /health                             - Health check
echo   - GET  /fetch-all-questions                - All stored questions
echo   - GET  /fetch-questions-by-category/{cat}  - Questions by category
echo   - GET  /fetch-questions-by-role/{role}     - Questions by role
echo   - GET  /fetch-question/{id}                - Single question by ID
echo   - POST /generate-question                  - Generate + store new question
echo   - POST /evaluate-answer                    - Evaluate user answer
echo.
echo Press Ctrl+C to stop the server
echo.

python -m uvicorn main:app --reload --port 8000

pause
