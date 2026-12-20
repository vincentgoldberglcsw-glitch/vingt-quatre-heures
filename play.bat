@echo off
rem Start local server; serve.ps1 opens the browser after the listener starts.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
