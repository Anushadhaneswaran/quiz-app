#!/bin/bash

echo "================================================"
echo "  QuizMaster - Full Stack Setup Script (Unix)"
echo "================================================"
echo ""

# Check prerequisites
echo "[1/4] Checking prerequisites..."
command -v java >/dev/null 2>&1 || { echo "ERROR: Java 17+ not found. Install from https://adoptium.net"; exit 1; }
command -v mvn >/dev/null 2>&1 || { echo "ERROR: Maven not found. Install from https://maven.apache.org"; exit 1; }
command -v node >/dev/null 2>&1 || { echo "ERROR: Node.js not found. Install from https://nodejs.org"; exit 1; }
command -v mysql >/dev/null 2>&1 || { echo "ERROR: MySQL not found. Install MySQL 8+"; exit 1; }
echo "✓ Prerequisites OK"
echo ""

# Setup DB
echo "[2/4] Setting up MySQL database..."
echo "Enter your MySQL root password:"
mysql -u root -p < database/schema.sql
echo "✓ Database setup complete"
echo ""

# Frontend deps
echo "[3/4] Installing frontend dependencies..."
cd frontend && npm install && cd ..
echo "✓ Frontend dependencies installed"
echo ""

echo "================================================"
echo "  Setup Complete!"
echo "================================================"
echo ""
echo "To run the application:"
echo ""
echo "  Terminal 1 (Backend):"
echo "    cd backend && mvn spring-boot:run"
echo ""
echo "  Terminal 2 (Frontend):"
echo "    cd frontend && npm start"
echo ""
echo "  Then open: http://localhost:3000"
echo "  Admin login: admin / password123"
