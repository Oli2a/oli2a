@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js n'est pas installe.
  echo  1. Ouvrez https://nodejs.org
  echo  2. Telechargez la version LTS et installez-la
  echo  3. Relancez ce fichier
  echo.
  pause
  exit /b
)

if not exist .env (
  echo  Premiere utilisation : collez votre cle API Mistral.
  echo  Vous pouvez la copier sur https://console.mistral.ai/
  set /p KEY=Cle API puis Entree:
  echo MISTRAL_API_KEY=!KEY!>.env
  echo.
)

if not exist node_modules (
  echo  Installation en cours (1-2 minutes, une seule fois)...
  call npm install
  echo.
)

echo  Demarrage du Daily English Coach...
echo  Votre navigateur va s'ouvrir sur http://localhost:3000
start "" cmd /c "timeout /t 4 /nobreak >nul & start http://localhost:3000"
node --env-file=.env --import tsx src/server.ts
pause
