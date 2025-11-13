# Goal Tracker - AI-Powered Goal Management

A full-stack web application that transforms how you create, track, and achieve personal and professional goals using AI-powered insights from Google's Gemini API.

## Features

- **AI-Powered Goal Creation**: Input goals in natural language and get structured plans with milestones, metrics, and motivational content
- **Multiple View Modes**: Dashboard, List, Kanban board, Calendar, and Analytics views
- **Smart Progress Tracking**: Upload images/files and get AI feedback on your progress
- **AI Coach Chat**: Get personalized guidance, motivation, and accountability through conversational AI
- **Real-time Updates**: WebSocket support for live progress tracking
- **Analytics Dashboard**: AI-powered insights, pattern recognition, and trend analysis
- **Streak Tracking**: Monitor current and longest streaks with animated counters
- **Achievement System**: Track milestones and celebrate wins
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile

## Tech Stack

### Backend
- **Python 3.10+** with FastAPI
- **PostgreSQL** for database
- **SQLAlchemy** ORM
- **Google Gemini API** for AI capabilities
- **JWT** authentication
- **WebSockets** for real-time features

### Frontend
- **Next.js 14** (React)
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Axios** for API calls
- **Chart.js** for data visualization
- **Zustand** for state management

## Prerequisites

Before running the application, ensure you have:

- **Python 3.10 or higher**
- **Node.js 18+ and npm**
- **PostgreSQL 14+**
- **Google Gemini API Key** (Get from: https://makersuite.google.com/app/apikey)

## Quick Start Guide

### 1. Clone the Repository

```bash
cd goal-tracker
```

### 2. Set Up PostgreSQL Database

#### Option A: Using existing PostgreSQL installation

```bash
# Connect to PostgreSQL
sudo -u postgres psql

# Create database and user
CREATE DATABASE goaltracker;
CREATE USER goaltracker WITH PASSWORD 'goaltracker123';
GRANT ALL PRIVILEGES ON DATABASE goaltracker TO goaltracker;
\q
```

#### Option B: Using Docker for PostgreSQL only

```bash
docker run --name goal-tracker-db \
  -e POSTGRES_DB=goaltracker \
  -e POSTGRES_USER=goaltracker \
  -e POSTGRES_PASSWORD=goaltracker123 \
  -p 5432:5432 \
  -d postgres:15
```

### 3. Set Up Backend

```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Edit .env and add your Gemini API key
# The GEMINI_API_KEY should already be set in your environment
# If not, add it to the .env file:
# GEMINI_API_KEY=your-actual-gemini-api-key

# Run the backend server
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at: http://localhost:8000
API documentation at: http://localhost:8000/docs

### 4. Set Up Frontend

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local

# Start the development server
npm run dev
```

The frontend will be available at: http://localhost:3000

### 5. Access the Application

1. Open your browser and go to: http://localhost:3000
2. Create an account using the registration page
3. Start creating goals using natural language!

## Example Goals to Try

- "Run every morning at 7 AM for 30 minutes"
- "Read 2 books per month on personal development"
- "Learn Python programming, 1 hour daily"
- "Save $500 per month for emergency fund"
- "Meditate for 10 minutes every day"
- "Complete online machine learning course in 3 months"

## Project Structure

```
goal-tracker/
├── backend/
│   ├── app/
│   │   ├── api/           # API endpoints
│   │   │   ├── auth.py    # Authentication routes
│   │   │   ├── goals.py   # Goal management routes
│   │   │   ├── progress.py # Progress tracking routes
│   │   │   └── chat.py    # AI chat routes
│   │   ├── core/          # Core utilities
│   │   │   ├── config.py  # Configuration
│   │   │   ├── security.py # Security utilities
│   │   │   └── dependencies.py # FastAPI dependencies
│   │   ├── models/        # Database models
│   │   ├── schemas/       # Pydantic schemas
│   │   ├── services/      # Business logic
│   │   │   ├── gemini_service.py # AI integration
│   │   │   └── auth_service.py   # Auth logic
│   │   ├── db/            # Database setup
│   │   └── main.py        # FastAPI application
│   ├── uploads/           # User uploaded files
│   ├── requirements.txt   # Python dependencies
│   └── .env.example       # Environment variables template
│
└── frontend/
    ├── src/
    │   ├── components/    # React components
    │   │   ├── Layout.tsx
    │   │   ├── GoalInput.tsx
    │   │   └── GoalCard.tsx
    │   ├── contexts/      # React contexts
    │   │   └── AuthContext.tsx
    │   ├── pages/         # Next.js pages
    │   │   ├── index.tsx
    │   │   ├── login.tsx
    │   │   ├── register.tsx
    │   │   ├── dashboard.tsx
    │   │   ├── chat.tsx
    │   │   └── analytics.tsx
    │   ├── styles/        # CSS styles
    │   ├── types/         # TypeScript types
    │   └── utils/         # Utilities
    │       └── api.ts     # API client
    ├── public/            # Static files
    ├── package.json       # Node dependencies
    └── .env.local.example # Environment variables template
```

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get token
- `GET /auth/me` - Get current user info

### Goals
- `POST /goals` - Create goal from natural language
- `GET /goals` - Get all goals (with filters)
- `GET /goals/{id}` - Get specific goal
- `PATCH /goals/{id}` - Update goal
- `DELETE /goals/{id}` - Delete goal
- `POST /goals/{id}/milestones` - Add milestone
- `PATCH /goals/milestones/{id}` - Update milestone

### Progress
- `POST /progress` - Create progress entry (with file upload)
- `GET /progress/goal/{id}` - Get progress entries
- `GET /progress/analytics/goal/{id}` - Get AI analytics

### Chat
- `POST /chat` - Send message to AI coach
- `GET /chat` - Get chat history
- `DELETE /chat` - Clear chat history

### WebSocket
- `WS /ws/{user_id}` - WebSocket connection for real-time updates

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://goaltracker:goaltracker123@localhost:5432/goaltracker
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
GEMINI_API_KEY=your-gemini-api-key
REDIS_URL=redis://localhost:6379/0
ENVIRONMENT=development
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Restart PostgreSQL
sudo systemctl restart postgresql

# Test connection
psql -U goaltracker -d goaltracker -h localhost
```

### Backend Issues

```bash
# Check Python version
python3 --version  # Should be 3.10+

# Reinstall dependencies
pip install --force-reinstall -r requirements.txt

# Check if port 8000 is available
lsof -i :8000
```

### Frontend Issues

```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Check if port 3000 is available
lsof -i :3000
```

### Gemini API Issues

- Verify your API key is correct
- Check your API quota at https://makersuite.google.com/
- Ensure GEMINI_API_KEY environment variable is set

## Development Tips

### Run Backend with Auto-reload
```bash
cd backend
uvicorn app.main:app --reload
```

### Run Frontend with Hot Reload
```bash
cd frontend
npm run dev
```

### View API Documentation
Visit http://localhost:8000/docs for interactive API documentation (Swagger UI)

### Database Migrations
```bash
cd backend
# If you need to reset the database
python -c "from app.db.database import init_db; init_db()"
```

## Features Roadmap

### Implemented ✅
- Natural language goal creation with AI
- User authentication (JWT)
- Goal CRUD operations
- AI-powered goal structuring
- Progress tracking with file uploads
- AI feedback on progress
- Real-time WebSocket support
- AI chat coach
- Analytics dashboard with AI insights
- Streak tracking
- Milestone management
- Multiple goal views

### Future Enhancements 🚀
- OAuth integration (Google, GitHub)
- Redis caching
- Push notifications
- Calendar export (Google Calendar, iCal)
- Kanban drag-and-drop view
- Premium subscription features
- Mobile app (React Native)
- Social features (share goals, accountability partners)
- Gamification (badges, leaderboards)
- Custom goal templates

## Security Notes

- Change the `SECRET_KEY` in production
- Use strong database passwords
- Enable HTTPS in production
- Keep API keys secure (never commit to git)
- Use environment variables for sensitive data

## Performance Tips

- Database indexing is already configured
- Use Redis for caching (optional, see Redis setup)
- Enable gzip compression in production
- Use CDN for static assets
- Implement rate limiting for API endpoints

## Contributing

This is a personal project, but suggestions and improvements are welcome!

## License

This project is for educational and personal use.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation at http://localhost:8000/docs
3. Check application logs for error details

## Acknowledgments

- Google Gemini API for AI capabilities
- FastAPI for the excellent Python web framework
- Next.js and React teams
- The open-source community

---

**Happy Goal Tracking! 🎯**
