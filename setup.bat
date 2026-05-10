@echo off
echo ================================================
echo   QuizMaster - Full Stack Setup Script (Windows)
echo ================================================
echo.

echo [1/4] Checking prerequisites...
java -version 2>nul || (echo ERROR: Java 17+ not found. Install from https://adoptium.net && pause && exit /b)
mvn -version 2>nul || (echo ERROR: Maven not found. Install from https://maven.apache.org && pause && exit /b)
node -version 2>nul || (echo ERROR: Node.js not found. Install from https://nodejs.org && pause && exit /b)
echo Prerequisites OK!
echo.

echo [2/4] Setting up MySQL database...
echo Please enter your MySQL root password when prompted:
mysql -u root -p < database\schema.sql
echo Database setup complete!
echo.

echo [3/4] Installing frontend dependencies...
cd frontend
call npm install
cd ..
echo Frontend dependencies installed!
echo.

echo ================================================
echo   Setup Complete!
echo ================================================
echo.
echo To run the application:
echo.
echo   Terminal 1 (Backend):
echo     cd backend
echo     mvn spring-boot:run
echo.
echo   Terminal 2 (Frontend):
echo     cd frontend
echo     npm start
echo.
echo   Then open: http://localhost:3000
echo   Admin login: admin / password123
echo.
pause
