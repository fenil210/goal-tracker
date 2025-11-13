#!/bin/bash

echo "🎯 Goal Tracker - Setup Script"
echo "================================"
echo ""

# Check prerequisites
echo "Checking prerequisites..."

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.10+"
    exit 1
fi

PYTHON_VERSION=$(python3 --version | cut -d' ' -f2 | cut -d'.' -f1,2)
echo "✅ Python $PYTHON_VERSION found"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+"
    exit 1
fi

NODE_VERSION=$(node --version)
echo "✅ Node.js $NODE_VERSION found"

# Check npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm"
    exit 1
fi

NPM_VERSION=$(npm --version)
echo "✅ npm $NPM_VERSION found"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL client not found. Make sure PostgreSQL is installed and running."
    echo "   You can also use Docker: docker run --name goal-tracker-db -e POSTGRES_DB=goaltracker -e POSTGRES_USER=goaltracker -e POSTGRES_PASSWORD=goaltracker123 -p 5432:5432 -d postgres:15"
else
    echo "✅ PostgreSQL client found"
fi

echo ""
echo "Setting up backend..."
cd backend

# Create virtual environment
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo "Installing Python dependencies..."
pip install -q -r requirements.txt

# Create .env file
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "✅ Created backend/.env file"
    echo "⚠️  Please edit backend/.env and add your GEMINI_API_KEY"
fi

cd ..

echo ""
echo "Setting up frontend..."
cd frontend

# Install dependencies
echo "Installing Node.js dependencies..."
npm install --silent

# Create .env.local file
if [ ! -f ".env.local" ]; then
    cp .env.local.example .env.local
    echo "✅ Created frontend/.env.local file"
fi

cd ..

# Make start scripts executable
chmod +x start-backend.sh
chmod +x start-frontend.sh

echo ""
echo "================================"
echo "✅ Setup Complete!"
echo "================================"
echo ""
echo "📋 Next Steps:"
echo ""
echo "1. Set up PostgreSQL database:"
echo "   sudo -u postgres psql"
echo "   CREATE DATABASE goaltracker;"
echo "   CREATE USER goaltracker WITH PASSWORD 'goaltracker123';"
echo "   GRANT ALL PRIVILEGES ON DATABASE goaltracker TO goaltracker;"
echo ""
echo "   OR use Docker:"
echo "   docker run --name goal-tracker-db -e POSTGRES_DB=goaltracker -e POSTGRES_USER=goaltracker -e POSTGRES_PASSWORD=goaltracker123 -p 5432:5432 -d postgres:15"
echo ""
echo "2. Add your Gemini API key to backend/.env:"
echo "   GEMINI_API_KEY=your-api-key-here"
echo ""
echo "3. Start the backend (in one terminal):"
echo "   ./start-backend.sh"
echo ""
echo "4. Start the frontend (in another terminal):"
echo "   ./start-frontend.sh"
echo ""
echo "5. Open http://localhost:3000 in your browser"
echo ""
echo "📚 For more details, see README.md"
echo ""
