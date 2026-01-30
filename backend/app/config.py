"""
Application Configuration
Environment-based settings management
"""

import os
from typing import Optional
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables"""
    
    # API Settings
    app_name: str = "Smart Companion API"
    debug: bool = False
    api_version: str = "1.0.0"
    
    # Server Settings
    host: str = "0.0.0.0"
    port: int = 8000
    
    # Database Settings
    data_dir: str = "./data"
    
    # Security Settings
    encryption_key: Optional[str] = None
    encryption_salt: str = "smart_companion_salt_2024"
    
    # OpenAI Settings
    openai_api_key: Optional[str] = None
    openai_model: str = "gpt-4o-mini"
    
    # CORS Settings
    cors_origins: str = "http://localhost:3000,http://localhost:5173"
    
    # Performance Settings
    max_decomposition_time_seconds: float = 5.0
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


def get_settings() -> Settings:
    """Get application settings singleton"""
    return Settings()
