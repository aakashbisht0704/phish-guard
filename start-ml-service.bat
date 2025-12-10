@echo off
echo ===============================================
echo    PhishGuard - Starting ML Service
echo ===============================================
echo.

cd ml-service

echo Checking Python installation...
python --version
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    echo Please install Python 3.10+ from python.org
    pause
    exit /b 1
)

echo.
echo Starting ML Service on http://localhost:8000
echo API Documentation: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the service
echo.

python main.py

pause
