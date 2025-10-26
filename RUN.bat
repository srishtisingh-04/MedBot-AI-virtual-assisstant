@echo off
cls
echo ========================================
echo     MediBot - Starting Application
echo ========================================
echo.

cd /d "%~dp0"

echo Starting Backend Server...
start "MediBot Backend" cmd /k "cd backend && python app.py"

timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
start "MediBot Frontend" cmd /k "cd frontend && npm run dev"

timeout /t 5 /nobreak >nul

echo.
echo ========================================
echo     Opening Browser...
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Opening http://localhost:3000
echo.

start http://localhost:3000

echo ========================================
echo     Servers Started!
echo ========================================
echo.
echo Login: dr.smith / password123
echo.
echo Check the other windows for status
echo Press any key to close this window...
pause >nul

