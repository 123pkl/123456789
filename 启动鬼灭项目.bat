@echo off
chcp 65001 >nul
setlocal
title Kimetsu - Quick Start
rem Quick launcher mirrored from 123456789\YiJianQiDong.bat (start-all logic).
rem All paths below are absolute so this file works from the Desktop.
cd /d "C:\Users\Administrator\Desktop\123456789"

echo ============================================================
echo   Demon Slayer - ONE CLICK START
echo   Backend 8081   ^|   Frontend 5173
echo ============================================================

rem ---- Only change these lines if you move the projects ----
set "BACKEND_DIR=D:\workSpace\springBootTest"
set "FRONTEND_DIR=C:\Users\Administrator\Desktop\123456789\demon-slayer-login-vue"
set "PATCH_DIR=C:\Users\Administrator\Desktop\123456789\backend-patch"
set "BACKEND_SRC=%BACKEND_DIR%\src\main\java\com\fenglin\springboottest"
set "JAR_REL=target\springBootTest-0.0.1-SNAPSHOT.jar"

echo.
echo [1/7] Checking prerequisites ...
where java >nul 2>&1
if errorlevel 1 ( echo [ERROR] java not found in PATH. & goto :fail )
where npm >nul 2>&1
if errorlevel 1 ( echo [ERROR] npm not found in PATH. & goto :fail )
if not exist "%BACKEND_DIR%\pom.xml" (
    echo [ERROR] Backend source not found: %BACKEND_DIR%
    echo         Edit BACKEND_DIR at the top of this file.
    goto :fail
)
echo       OK.

echo [2/7] Stopping old services on 8081 / 5173 ...
call :killport 8081
call :killport 5173

echo [3/7] Checking backend login API ...
if not exist "%BACKEND_SRC%\AuthController.java" (
    if exist "%PATCH_DIR%\AuthController.java" (
        echo       AuthController.java missing - restoring from backup ...
        if not exist "%BACKEND_SRC%" mkdir "%BACKEND_SRC%" >nul 2>&1
        copy /Y "%PATCH_DIR%\AuthController.java" "%BACKEND_SRC%\AuthController.java" >nul
    ) else (
        echo [WARN] AuthController.java missing and no backup found.
        echo        Login / register will NOT work.
    )
)

echo [4/7] Building backend ...
set MAVEN_OPTS=-Dfile.encoding=UTF-8
pushd "%BACKEND_DIR%"
call .\mvnw.cmd -q -DskipTests clean package
if errorlevel 1 (
    echo [ERROR] Backend build failed. See output above.
    popd
    goto :fail
)
popd
if not exist "%BACKEND_DIR%\%JAR_REL%" (
    echo [ERROR] Jar was not produced.
    goto :fail
)
echo       Jar ready.

echo [5/7] Starting backend on 8081 ...
start "Kimetsu-Backend-8081" cmd /k "cd /d %BACKEND_DIR% && java -Dfile.encoding=UTF-8 -jar %JAR_REL% --server.port=8081"

echo [6/7] Starting frontend on 5173 ...
if not exist "%FRONTEND_DIR%\node_modules" (
    echo       node_modules missing - running npm install ...
    pushd "%FRONTEND_DIR%"
    call npm install
    if errorlevel 1 ( echo [ERROR] npm install failed. & popd & goto :fail )
    popd
)
start "Kimetsu-Frontend-5173" cmd /k "cd /d %FRONTEND_DIR% && npm run dev"

echo [7/7] Waiting for both services (up to 90s) ...
set TRIES=0
:wait_loop
set /a TRIES+=1
if %TRIES% GTR 90 goto :wait_timeout
curl -s --noproxy "*" http://192.168.68.13:8081/api/auth/ping 2>nul | findstr /C:"pong" >nul
if errorlevel 1 goto :wait_tick
curl -s -f -o NUL --noproxy "*" http://192.168.68.13:5173/ >nul 2>&1
if errorlevel 1 goto :wait_tick
goto :ready

:wait_tick
ping -n 2 127.0.0.1 >nul
goto :wait_loop

:wait_timeout
echo.
echo [WARN] Services did not become ready within 90s.
echo        Check the two log windows for errors:
echo          Kimetsu-Backend-8081 / Kimetsu-Frontend-5173
echo.
pause
exit /b 1

:ready
echo       Both services are UP after ~%TRIES%s.
echo.
echo ============================================================
echo   READY
echo   Login    : http://192.168.68.13:5173/#/login
echo   Register: http://192.168.68.13:5173/#/register
echo   Battle  : http://192.168.68.13:5173/tanjiro-battle.html
echo   Backend : http://192.168.68.13:8081/api/auth/ping
echo   Logs    : windows "Kimetsu-Backend-8081" / "Kimetsu-Frontend-5173"
echo   Stop    : use the Desktop "Stop Kimetsu" launcher
echo ============================================================
start "" "http://192.168.68.13:5173/#/login"
echo.
echo This window closes automatically; the services keep running.
timeout /t 10 /nobreak >nul
exit /b 0

:fail
echo.
echo [FAILED] Startup aborted. Fix the error above and run again.
pause
exit /b 1

:killport
for /f "tokens=5" %%P in ('netstat -ano ^| findstr ":%~1" ^| findstr "LISTENING"') do taskkill /F /PID %%P >nul 2>&1
exit /b 0
