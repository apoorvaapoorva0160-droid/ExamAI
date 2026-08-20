@echo off
setlocal enabledelayedexpansion

title ExamAI - Setup Wizard

echo ============================================================
echo           ExamAI - Automated Setup ^& Installation
echo ============================================================
echo.

:: 1. Check Python
echo [1/5] Checking Python installation...
python --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Python is not installed or not found in your PATH.
    echo.
    echo Please follow these steps:
    echo  1. Download Python 3.10 or 3.11 from https://www.python.org/downloads/
    echo  2. Run the installer and check the box: "Add Python to PATH"
    echo  3. Restart your command prompt and run setup.bat again.
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('python --version 2^>^&1') do echo [OK] Found %%i

:: 2. Check Node.js and npm
echo.
echo [2/5] Checking Node.js and npm...
node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Node.js is not installed or not found in your PATH.
    echo.
    echo Please follow these steps:
    echo  1. Download and install Node.js LTS from https://nodejs.org/
    echo  2. Complete the installation with default settings.
    echo  3. Restart your command prompt and run setup.bat again.
    echo.
    pause
    exit /b 1
)

call npm --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] npm is not installed or not found in your PATH.
    echo Please reinstall Node.js LTS from https://nodejs.org/
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version 2^>^&1') do set "NODE_VER=%%i"
for /f "tokens=*" %%i in ('call npm --version 2^>^&1') do set "NPM_VER=%%i"
echo [OK] Found Node.js !NODE_VER! and npm !NPM_VER!

:: 3. Check Ollama
echo.
echo [3/5] Checking Ollama installation...
ollama --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Ollama is not installed or not found in your PATH.
    echo.
    echo Please follow these steps:
    echo  1. Download and install Ollama for Windows from https://ollama.com/download
    echo  2. Launch Ollama from your Start menu.
    echo  3. Run setup.bat again.
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('ollama --version 2^>^&1') do echo [OK] Found %%i

:: 4. Setup Python Virtual Environment and Backend Dependencies
echo.
echo [4/5] Setting up Python backend environment...
set "BACKEND_DIR=%~dp0backend"
set "VENV_DIR=%BACKEND_DIR%\venv"
set "VENV_PYTHON=%VENV_DIR%\Scripts\python.exe"

if not exist "%VENV_PYTHON%" (
    echo [INFO] Creating Python virtual environment in backend\venv...
    python -m venv "%VENV_DIR%"
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo [ERROR] Failed to create Python virtual environment.
        echo Please ensure you have sufficient permissions and disk space.
        echo.
        pause
        exit /b 1
    )
    echo [OK] Virtual environment created successfully.
) else (
    echo [OK] Existing virtual environment found.
)

echo [INFO] Installing / updating Python dependencies from backend\requirements.txt...
"%VENV_PYTHON%" -m pip install -r "%BACKEND_DIR%\requirements.txt"
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Failed to install backend dependencies.
    echo Please check your internet connection and try running setup.bat again.
    echo.
    pause
    exit /b 1
)
echo [OK] Backend dependencies installed successfully.

:: 5. Setup Frontend Dependencies
echo.
echo [5/5] Setting up React frontend dependencies...
set "FRONTEND_DIR=%~dp0frontend"
pushd "%FRONTEND_DIR%"
echo [INFO] Running npm install in frontend...
call npm install
if %ERRORLEVEL% NEQ 0 (
    popd
    echo.
    echo [ERROR] Failed to install frontend dependencies with npm.
    echo Please check your internet connection and try running setup.bat again.
    echo.
    pause
    exit /b 1
)
popd
echo [OK] Frontend dependencies installed successfully.

:: 6. Check Ollama Model
echo.
echo ------------------------------------------------------------
echo Checking Ollama AI Model: gemma3:1b
echo ------------------------------------------------------------
ollama list 2>nul | findstr /i "gemma3:1b" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Model 'gemma3:1b' was not found in your local Ollama library.
    echo [INFO] Attempting to pull 'gemma3:1b' automatically...
    ollama pull gemma3:1b
    ollama list 2>nul | findstr /i "gemma3:1b" >nul 2>&1
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo [ERROR] Could not pull 'gemma3:1b'.
        echo Please make sure the Ollama application is running in your taskbar,
        echo then open a command prompt and run: ollama pull gemma3:1b
        echo.
        pause
        exit /b 1
    )
)
echo [OK] Ollama model 'gemma3:1b' is installed and ready.

echo.
echo ============================================================
echo   [SUCCESS] ExamAI setup completed successfully!
echo ============================================================
echo.
echo You can now start the application anytime by running:
echo   start.bat
echo.
pause
