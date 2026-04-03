@echo off
setlocal
set "PORT=5501"
set "ROOT=%~dp0"
echo Servindo: %ROOT%
echo Porta: %PORT%
start "" "http://127.0.0.1:%PORT%/index.html"
py "%ROOT%scripts\serve_utf8.py"
endlocal
