# Backend API

FastAPI backend for the Marketplace application.

## Setup

1. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Configure environment:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Run database migrations:
```bash
alembic upgrade head
```

5. Start the server:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Database Migrations

### Create a new migration
```bash
alembic revision --autogenerate -m "description of changes"
```

### Apply migrations
```bash
alembic upgrade head
```

### Rollback migration
```bash
alembic downgrade -1
```

## Testing

```bash
pytest
```

## Project Structure

- `main.py` - FastAPI application entry point
- `models.py` - SQLAlchemy database models
- `schemas.py` - Pydantic schemas for request/response validation
- `auth.py` - Authentication utilities (JWT, password hashing)
- `database.py` - Database connection and session management
- `config.py` - Configuration settings
- `routers/` - API route handlers organized by feature
- `ai_service.py` - AI-powered features (OpenAI integration)
- `cloudinary_config.py` - Cloudinary image upload configuration
- `alembic/` - Database migration files
