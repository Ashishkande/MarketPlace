from fastapi import FastAPI 
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from routers import reports
from routers import admin, auth, categories, chat, notifications, products
from database import engine, Base
from routers import users
from celery_app import celery_app

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Marketplace API",
    description="A full-stack second-hand marketplace API",
    version="1.0.0"
)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Vite default ports
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(products.router)
app.include_router(categories.router)
app.include_router(users.router)
app.include_router(chat.router)
app.include_router(notifications.router)
app.include_router(admin.router)
app.include_router(reports.router)


@app.get("/")
def root():
    return {
        "message": "Welcome to Marketplace API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/celery-health")
def celery_health_check():
    try:
        celery_app.control.ping()
        return {"status": "healthy", "celery": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "celery": "disconnected", "error": str(e)}
