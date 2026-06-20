# Local Setup Guide (Without Docker)

This guide will help you run the Marketplace application locally without Docker.

## Prerequisites

- Python 3.11+
- Node.js 18+
- PostgreSQL 15+
- Redis 7+ (optional, for background tasks)

## 1. Database Setup

### Install PostgreSQL

**Windows:**
- Download from https://www.postgresql.org/download/windows/
- Run the installer and set a password (default: postgres)

**macOS:**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Linux (Ubuntu):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE marketplace;

# Exit
\q
```

## 2. Backend Setup

### Navigate to Backend Directory
```bash
cd backend
```

### Create Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### Install Dependencies
```bash
pip install -r requirements.txt
```

### Configure Environment

Create a `.env` file in the backend directory:
```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/marketplace
SECRET_KEY=your-secret-key-here-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
REDIS_URL=redis://localhost:6379/0
OPENAI_API_KEY=your-openai-api-key
```

### Run Database Migrations
```bash
alembic upgrade head
```

### Start Backend Server
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The backend API will be available at: http://localhost:8000
API Documentation: http://localhost:8000/docs

## 3. Frontend Setup

### Navigate to Frontend Directory (New Terminal)
```bash
cd frontend
```

### Install Dependencies
```bash
npm install
```

### Configure Environment

Create a `.env` file in the frontend directory:
```bash
VITE_API_URL=http://localhost:8000
```

### Start Frontend Development Server
```bash
npm run dev
```

The frontend will be available at: http://localhost:5173

## 4. Optional: Redis Setup (for Background Tasks)

### Install Redis

**Windows:**
- Download from https://redis.io/download/ or use WSL
- Or use Docker: `docker run -d -p 6379:6379 redis`

**macOS:**
```bash
brew install redis
brew services start redis
```

**Linux (Ubuntu):**
```bash
sudo apt update
sudo apt install redis-server
sudo systemctl start redis
```

### Start Celery Worker (Optional)

In a new terminal in the backend directory:
```bash
cd backend
venv\Scripts\activate  # Windows
# or
source venv/bin/activate  # macOS/Linux

celery -A celery_app worker --loglevel=info
```

### Start Celery Beat (Optional - for scheduled tasks)

In another new terminal:
```bash
cd backend
venv\Scripts\activate  # Windows
# or
source venv/bin/activate  # macOS/Linux

celery -A celery_app beat --loglevel=info
```

## 5. Verify Setup

1. Open http://localhost:8000/docs in your browser to see the API documentation
2. Open http://localhost:5173 to see the frontend
3. Try registering a new user
4. Create a product listing
5. Test the chat functionality

## Troubleshooting

### Backend Issues

**Database connection error:**
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env file
- Verify database exists: `psql -U postgres -l`

**Module not found errors:**
- Ensure virtual environment is activated
- Reinstall dependencies: `pip install -r requirements.txt`

### Frontend Issues

**Port already in use:**
- Change port in vite.config.js or kill the process using port 5173

**API connection errors:**
- Ensure backend is running on port 8000
- Check VITE_API_URL in frontend .env file

### Migration Issues

**Alembic not working:**
- Ensure DATABASE_URL is correct
- Try: `alembic revision --autogenerate -m "init"`
- Then: `alembic upgrade head`

## Development Tips

- Backend auto-reloads on file changes with `--reload` flag
- Frontend hot-reloads automatically
- Check backend logs for API errors
- Use browser DevTools for frontend debugging
- API documentation available at /docs endpoint
