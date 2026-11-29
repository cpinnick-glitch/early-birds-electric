@echo off
cd /d "%~dp0"
echo Backing up Early Birds website to GitHub... this window closes by itself.
git push -u origin main > push-log.txt 2>&1
echo EXIT CODE %ERRORLEVEL% >> push-log.txt
