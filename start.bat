@echo off
echo ==========================================
echo    Real-Time System Dashboard Startup     
echo ==========================================
echo.

set PATH=%PATH%;C:\Program Files\nodejs\

echo [1/2] Starting Node.js Backend Server on port 3001...
start "SysDash Backend" cmd /k "cd server && node index.js"

echo [2/2] Starting Vite React Frontend Server...
start "SysDash Frontend" cmd /k "cd client && npm.cmd run dev"

echo.
echo Servers are starting in new windows.
echo Please wait a few seconds and then navigate to:
echo http://localhost:5173/
echo.
pause
