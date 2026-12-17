@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js가 필요해요. & pause & exit /b)
start "" /b cmd /c "timeout /t 1 >nul & start http://127.0.0.1:8765"
node server.js
pause
