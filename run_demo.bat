@echo off
chcp 65001 > nul
title 2D_3D_Report1 라이브 발표 시연 런처
powershell -ExecutionPolicy Bypass -File "%~dp0run_demo.ps1"
pause
