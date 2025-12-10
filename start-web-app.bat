@echo off
echo ===============================================
echo    PhishGuard - Starting Web Application
echo ===============================================
echo.

echo Checking Node.js installation...
node --version
if errorlevel 1 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js 18+ from nodejs.org
    pause
    exit /b 1
)

echo.
echo Starting PhishGuard Web App...
echo.
echo The application will be available at:
echo   http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo.

npm run dev

pause
