@echo off
setlocal
cd /d "%~dp0"

REM Prefer Node; fall back to Python; else just open the page.
where node >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:8791/index.html"
  node server.js
  exit /b
)

where python >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:8791/index.html"
  python -m http.server 8791 --directory "%~dp0"
  exit /b
)

echo No Node or Python found. Opening the app directly - note:
echo data will not sync between the two pages in this mode.
start "" "%~dp0index.html"
