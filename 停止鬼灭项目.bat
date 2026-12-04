@echo off
chcp 65001 >nul
title Kimetsu - Quick Stop
cd /d "C:\Users\Administrator\Desktop\123456789"

echo Stopping backend 8081 / frontend 5173 ...
for /f "tokens=5" %%P in ('netstat -ano ^| findstr ":8081" ^| findstr "LISTENING"') do (
    echo   Killing backend PID=%%P
    taskkill /F /PID %%P >nul 2>&1
)
for /f "tokens=5" %%P in ('netstat -ano ^| findstr ":5173" ^| findstr "LISTENING"') do (
    echo   Killing frontend PID=%%P
    taskkill /F /PID %%P >nul 2>&1
)
taskkill /FI "WINDOWTITLE eq Kimetsu-Backend-8081*" /F /T >nul 2>&1
taskkill /FI "WINDOWTITLE eq Kimetsu-Frontend-5173*" /F /T >nul 2>&1
echo Done.
timeout /t 3 /nobreak >nul
