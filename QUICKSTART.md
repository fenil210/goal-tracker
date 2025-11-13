# Quick Start Guide

Get the Goal Tracker running in 5 minutes!

## Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL (or Docker)
- Gemini API Key

## Setup Steps

### 1. Run Setup Script

```bash
chmod +x setup.sh
./setup.sh
```

### 2. Setup Database

**Option A: Local PostgreSQL**
```bash
sudo -u postgres psql
CREATE DATABASE goaltracker;
CREATE USER goaltracker WITH PASSWORD 'goaltracker123';
GRANT ALL PRIVILEGES ON DATABASE goaltracker TO goaltracker;
\q
```

**Option B: Docker**
```bash
docker run --name goal-tracker-db \
  -e POSTGRES_DB=goaltracker \
  -e POSTGRES_USER=goaltracker \
  -e POSTGRES_PASSWORD=goaltracker123 \
  -p 5432:5432 \
  -d postgres:15
```

### 3. Add API Key

Edit `backend/.env` and add:
```
GEMINI_API_KEY=your-actual-api-key-here
```

Get your key from: https://makersuite.google.com/app/apikey

### 4. Start Backend

```bash
./start-backend.sh
```

Backend runs at: http://localhost:8000

### 5. Start Frontend (New Terminal)

```bash
./start-frontend.sh
```

Frontend runs at: http://localhost:3000

### 6. Create Account & Start!

1. Open http://localhost:3000
2. Click "Sign up"
3. Create your account
4. Start creating goals!

## Example Goals

Try these natural language inputs:

- "Run every morning at 7 AM for 30 minutes"
- "Read 2 books per month"
- "Learn Python, 1 hour daily"
- "Save $500 per month"

## Troubleshooting

### Port Already in Use

```bash
# Backend (port 8000)
lsof -ti:8000 | xargs kill -9

# Frontend (port 3000)
lsof -ti:3000 | xargs kill -9
```

### Database Connection Failed

Check PostgreSQL is running:
```bash
sudo systemctl status postgresql
```

Or check Docker container:
```bash
docker ps | grep goal-tracker-db
```

### Module Not Found

```bash
# Backend
cd backend
source venv/bin/activate
pip install -r requirements.txt

# Frontend
cd frontend
npm install
```

## Need Help?

See full README.md for detailed documentation and troubleshooting.
