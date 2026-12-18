@echo off
rem Chauves qui peut (jeu seul)
title Chauves qui peut
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js est introuvable. Installe-le depuis https://nodejs.org
  pause
  exit /b 1
)
start "" http://localhost:3006
node server.js
pause
