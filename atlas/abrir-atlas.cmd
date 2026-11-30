@echo off
rem Abre o Atlas Geopolitico: liga o servidor local (se ainda nao estiver ligado) e abre o navegador.
rem Para desligar o servidor, feche a janela minimizada "Atlas - servidor" na barra de tarefas.
cd /d "%~dp0"
powershell -NoProfile -Command "if (-not (Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue)) { Start-Process cmd -ArgumentList '/c','title Atlas - servidor && python -m http.server 5173' -WindowStyle Minimized; Start-Sleep -Seconds 2 }"
start "" http://localhost:5173
