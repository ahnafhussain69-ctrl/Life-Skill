@echo off
title Shikhi Dokkho - Interactive Learning Platform
echo ======================================================================
echo    Shikhi Dokkho - Interactive Computer and Life Skills Platform
echo    CSE309 - Independent University, Bangladesh (IUB)
echo ======================================================================
echo.
echo [1] Opening application in default web browser...
start "" "%~dp0index.html"
echo.
echo [2] Starting local server at http://127.0.0.1:8000 ...
if exist "C:\php8.2\php.exe" (
    C:\php8.2\php.exe -S 127.0.0.1:8000
) else if exist "C:\xampp\php\php.exe" (
    C:\xampp\php\php.exe -S 127.0.0.1:8000
) else (
    echo Note: Standalone application opened directly via index.html.
    pause
)

