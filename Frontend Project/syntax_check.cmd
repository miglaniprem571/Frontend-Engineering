@echo off
node -c js\session-details.js 2>&1
echo ERRORLEVEL: %errorlevel%