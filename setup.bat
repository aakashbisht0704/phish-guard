@echo off
title PhishGuard - Complete Setup
color 0A
echo ===============================================
echo     PhishGuard - AI Phishing Email Detector
echo ===============================================
echo.
echo This script will set up PhishGuard from scratch.
echo.
echo Prerequisites:
echo   - Node.js 18+ (check: node --version)
echo   - Python 3.10+ (check: python --version)
echo   - npm (comes with Node.js)
echo   - pip (comes with Python)
echo.
pause

echo.
echo [1/6] Installing Node.js dependencies...
echo ===============================================
call npm install
if errorlevel 1 (
    echo Error installing Node.js dependencies!
    pause
    exit /b 1
)

echo.
echo [2/6] Installing Python dependencies...
echo ===============================================
cd ml-service
call pip install -r requirements.txt
if errorlevel 1 (
    echo Error installing Python dependencies!
    cd ..
    pause
    exit /b 1
)
cd ..

echo.
echo [3/6] Setting up database...
echo ===============================================
call npx prisma migrate dev --name init
if errorlevel 1 (
    echo Database migration failed!
    pause
    exit /b 1
)

echo.
echo [4/6] Generating Prisma Client...
echo ===============================================
call npx prisma generate
if errorlevel 1 (
    echo Prisma client generation failed!
    pause
    exit /b 1
)

echo.
echo [5/6] Seeding database with phishing templates...
echo ===============================================
call npm run db:seed
if errorlevel 1 (
    echo Database seeding failed!
    pause
    exit /b 1
)

echo.
echo [6/6] Checking environment variables...
echo ===============================================
if not exist .env (
    echo Warning: .env file not found!
    echo Please create .env file and add your GROQ_API_KEY
) else (
    echo .env file exists
    echo Please ensure GROQ_API_KEY is set in .env file
)

echo.
echo ===============================================
echo     Setup Complete! 
echo ===============================================
echo.
echo Next steps:
echo   1. Edit .env and add your GROQ_API_KEY
echo   2. Run start-ml-service.bat in one terminal
echo   3. Run start-web-app.bat in another terminal
echo   4. Open http://localhost:3000 in your browser
echo.
echo Useful commands:
echo   npx prisma studio  - View database in browser
echo   npm run db:seed    - Reseed database
echo.
pause
