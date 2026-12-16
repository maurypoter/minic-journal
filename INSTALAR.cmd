@echo off
setlocal
cd /d "%~dp0"
where npm >nul 2>&1 || goto prereq
where python >nul 2>&1 || goto prereq
echo Preparando MINIC Journal...
call npm ci --include=dev --no-audit --no-fund || goto error
call npm run build || goto error
start "" "%~dp0release\Instalar-MINIC-Journal.exe"
exit /b 0
:prereq
echo Instala Node.js LTS y Python 3 con la opcion Add Python to PATH.
echo https://nodejs.org/  https://www.python.org/downloads/windows/
:error
echo No se completo la compilacion. Revisa los mensajes anteriores.
pause
exit /b 1
