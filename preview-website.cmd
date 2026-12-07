@echo off
cd /d "%~dp0"
echo Building a PREVIEW of the Early Birds website (not live)... please wait.
call npx --yes vercel@latest --yes > preview-log.txt 2>&1
echo EXIT CODE %ERRORLEVEL% >> preview-log.txt
findstr /i "vercel.app" preview-log.txt
echo.
echo Copy the Preview link above into your browser. Nothing on earlybirdselectric.com has changed.
pause
