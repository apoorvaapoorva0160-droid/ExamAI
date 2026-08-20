@echo off
setlocal enabledelayedexpansion

title ExamAI - Launcher

echo ============================================================
echo                    ExamAI Launcher
echo ============================================================
echo.

set "BACKEND_DIR=%~dp0backend"
set "FRONTEND_DIR=%~dp0frontend"
set "VENV_PYTHON=%BACKEND_DIR%\venv\Scripts\python.exe"

:: 1. Verify backend virtual environment
if not exist "%VENV_PYTHON%" (
    echo [ERROR] Backend virtual environment not found.
    echo Please run setup.bat first to configure the environment.
    echo.
    pause
    exit /b 1
)

:: 2. Verify frontend dependencies
if not exist "%FRONTEND_DIR%\node_modules" (
    echo [ERROR] Frontend dependencies not found in frontend\node_modules.
    echo Please run setup.bat first to install all packages.
    echo.
    pause
    exit /b 1
)

:: 3. Verify Ollama is available
ollama --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Ollama command not found on system PATH.
    echo Please make sure Ollama is installed from https://ollama.com/
    echo.
    pause
    exit /b 1
)

:: Check if Ollama service is responsive or model is available
ollama list 2>nul | findstr /i "gemma3:1b" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Model 'gemma3:1b' was not detected in Ollama.
    echo Please ensure Ollama is running and run: ollama pull gemma3:1b
    echo.
)

echo [1/2] Starting FastAPI Backend on port 8000...
start "ExamAI Backend (FastAPI)" cmd /k "cd /d ""%BACKEND_DIR%"" && .\venv\Scripts\python.exe -m uvicorn main:app --port 8000"

echo [2/2] Starting Vite Frontend on port 5173...
start "ExamAI Frontend (Vite)" cmd /k "cd /d ""%FRONTEND_DIR%"" && npm run dev"

echo.
echo Waiting for servers to initialize...
powershell -Command "Start-Sleep -Seconds 3" >nul 2>&1

echo Opening ExamAI in your default web browser...
start http://localhost:5173

echo.
echo ============================================================
echo   ExamAI is now running!
echo ============================================================
echo.
echo   Frontend URL:  http://localhost:5173
echo   Backend API:   http://127.0.0.1:8000
echo.
echo   * Both server windows (Backend and Frontend) are running.
echo   * To STOP ExamAI, simply close the two opened server windows.
echo ============================================================
echo.
pause
