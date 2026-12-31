@echo off
echo ===================================================
echo Starting Kisan Setu - Smart India Hackathon 2026
echo ===================================================
set PATH=C:\Users\Raj\.node_dist\node-v20.11.1-win-x64;%PATH%

echo Starting Backend Server on http://localhost:5000...
start "Kisan Setu Backend" cmd /k "cd /d d:\KISAN SETU\backend && node index.js"

echo Starting Frontend Server on http://localhost:5173...
start "Kisan Setu Frontend" cmd /k "cd /d d:\KISAN SETU\frontend && npm run dev"

echo.
echo Both servers are launching!
echo Frontend will be accessible at: http://localhost:5173
echo Backend API will be accessible at: http://localhost:5000
echo.
