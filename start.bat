@echo off
echo Building and starting Interactive Data Structures Platform...
echo Docker must be installed and running.

docker compose up --build -d

echo.
echo Application started!
echo Frontend: http://localhost:5173
echo Backend API: http://localhost:8080
echo.
echo To stop, run: docker compose down
pause
