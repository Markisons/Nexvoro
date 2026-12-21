@echo off
title Nexvoro local server
cd /d "%~dp0"
start "Nexvoro server" cmd /k "node server.js"
timeout /t 1 >nul
start "" "http://localhost:8123/"
