"""
Smart Companion API - Main Entry Point
FastAPI backend for task decomposition and neuro-profile management
"""

from dotenv import load_dotenv
load_dotenv()  # Load .env file before other imports

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.routers import tasks, profiles, health
from app.database.connection import init_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database on startup"""
    init_database()
    yield


app = FastAPI(
    title="Smart Companion API",
    description="AI assistant for neurodiverse individuals - Task decomposition & executive function support",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router, tags=["Health"])
app.include_router(tasks.router, prefix="/api/tasks", tags=["Tasks"])
app.include_router(profiles.router, prefix="/api/profiles", tags=["Profiles"])


@app.get("/")
async def root():
    return {
        "message": "Smart Companion API",
        "version": "1.0.0",
        "docs": "/docs"
    }
