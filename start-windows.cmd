@echo off
setlocal
cd /d "%~dp0" || exit /b 1

set "TTS_PYTHON=.venv\Scripts\python.exe"
set "TTS_ASSETS=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1"

if not exist "%TTS_PYTHON%" goto install
if exist ".venv\kokoro-onnx-0.6.0.ready" goto models

:install
set "TTS_UV=uv.exe"
where uv.exe >nul 2>&1
if errorlevel 1 (
    if exist "%USERPROFILE%\.local\bin\uv.exe" (
        set "TTS_UV=%USERPROFILE%\.local\bin\uv.exe"
    ) else (
        echo Please install uv first: https://docs.astral.sh/uv/getting-started/installation/
        goto failed
    )
)

"%TTS_UV%" venv --allow-existing --python 3.12
if errorlevel 1 goto failed
"%TTS_UV%" pip install --python "%TTS_PYTHON%" kokoro-onnx==0.6.0
if errorlevel 1 goto failed
type nul > ".venv\kokoro-onnx-0.6.0.ready"

:models
if not exist models mkdir models
call :download kokoro-v1.0.onnx || goto failed
call :download voices-v1.0.bin || goto failed

echo Starting GPT Read-Aloud. Keep this window open while using the extension.
"%TTS_PYTHON%" server.py
if errorlevel 1 goto failed
exit /b 0

:download
if exist "models\%~1" exit /b 0
curl.exe --fail --location --retry 2 --output "models\%~1.part" "%TTS_ASSETS%/%~1"
if errorlevel 1 exit /b 1
move /y "models\%~1.part" "models\%~1" >nul
exit /b %errorlevel%

:failed
echo GPT Read-Aloud failed to start. See the error above.
if /I not "%~1"=="--no-pause" pause
exit /b 1
