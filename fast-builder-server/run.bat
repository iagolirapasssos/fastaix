@echo off
title FastAIX Local Build Server v2.2.0
echo ============================================================================
echo   FastAIX Local Build Server for MIT App Inventor and Kodular Extensions
echo   Fast-CLI by Jewel: https://github.com/jewelshkjony/fast-cli
echo ============================================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js was not found on your system!
    echo Please download and install Node.js LTS from:
    echo   https://nodejs.org/
    echo.
    pause
    exit /b 1
)

where java >nul 2>nul
if %errorlevel% neq 0 (
    echo [NOTICE] Java JDK 17+ was not detected in PATH.
    echo Make sure OpenJDK 17 or newer is installed to compile extensions.
    echo.
)

echo [INFO] Starting FastAIX local build server v2.2.0...
echo [INFO] Keep this window open while using FastAIX Studio in your browser!
echo.
node server.js
pause
