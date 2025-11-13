#!/bin/bash

echo "🚀 Starting Goal Tracker Frontend..."

# Navigate to frontend directory
cd frontend

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "⚙️  Creating .env.local file from template..."
    cp .env.local.example .env.local
fi

# Start the frontend server
echo "✅ Starting Next.js server on http://localhost:3000"
echo ""
npm run dev
