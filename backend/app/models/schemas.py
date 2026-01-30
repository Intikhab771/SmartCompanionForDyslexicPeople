"""
Pydantic schemas for request/response validation
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class StepGranularity(str, Enum):
    COARSE = "coarse"  # 3-5 steps
    MODERATE = "moderate"  # 5-8 steps
    FINE = "fine"  # 8-12 steps
    VERY_FINE = "very_fine"  # 12+ steps


class FontPreference(str, Enum):
    DEFAULT = "default"
    OPEN_DYSLEXIC = "OpenDyslexic"
    LEXEND = "Lexend"


# ============ Task Schemas ============

class MicroWin(BaseModel):
    """A single granular step - the atomic unit of task completion"""
    step_number: int
    title: str = Field(..., max_length=100)
    description: str = Field(..., max_length=500)
    estimated_minutes: int = Field(default=5, ge=1, le=60)
    is_completed: bool = False
    icon: Optional[str] = None
    tips: Optional[List[str]] = None
    sensory_notes: Optional[str] = None  # For autism support


class TaskRequest(BaseModel):
    """Request to decompose a task into micro-wins"""
    task_description: str = Field(..., min_length=3, max_length=1000)
    user_id: Optional[str] = None
    profile_id: Optional[str] = None
    context: Optional[str] = None  # Additional context for better decomposition
    
    class Config:
        json_schema_extra = {
            "example": {
                "task_description": "Clean the kitchen",
                "user_id": "user_123",
                "profile_id": "profile_456",
                "context": "I have ADHD and get overwhelmed by big cleaning tasks"
            }
        }


class TaskResponse(BaseModel):
    """Basic task response"""
    task_id: str
    original_task: str
    status: str


class DecompositionResult(BaseModel):
    """Full result of task decomposition"""
    task_id: str
    original_task: str
    micro_wins: List[MicroWin]
    total_steps: int
    estimated_total_time: int  # in minutes
    processing_time_ms: int
    
    class Config:
        json_schema_extra = {
            "example": {
                "task_id": "task_abc123",
                "original_task": "Clean the kitchen",
                "micro_wins": [
                    {
                        "step_number": 1,
                        "title": "Clear the counter",
                        "description": "Pick up any items on the counter and put them in their places",
                        "estimated_minutes": 3,
                        "is_completed": False,
                        "icon": "🧹"
                    }
                ],
                "total_steps": 8,
                "estimated_total_time": 25,
                "processing_time_ms": 1200
            }
        }


# ============ Profile Schemas ============

class ProfileSettings(BaseModel):
    """Detailed settings for a neuro-profile"""
    step_granularity: StepGranularity = StepGranularity.FINE
    max_step_duration_minutes: int = Field(default=15, ge=1, le=60)
    time_estimates: bool = True
    break_reminders: bool = True
    break_frequency_steps: int = Field(default=3, ge=1, le=10)
    
    # Visual preferences
    font_preference: FontPreference = FontPreference.DEFAULT
    high_contrast: bool = False
    use_icons: bool = True
    
    # Content preferences
    short_sentences: bool = True
    explicit_instructions: bool = True
    include_tips: bool = True
    
    # Gamification
    dopamine_boosters: bool = True
    show_streak: bool = True
    haptic_feedback: bool = True
    celebration_intensity: str = "medium"  # low, medium, high
    
    # Accessibility
    audio_support: bool = False
    sensory_considerations: bool = False
    change_warnings: bool = False
    routine_friendly: bool = False


class NeuroProfile(BaseModel):
    """Complete neuro-profile for a user"""
    id: str
    user_id: str
    name: str = Field(..., max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    primary_condition: Optional[str] = None  # ADHD, Autism, Dyslexia, Combined
    settings: ProfileSettings
    task_specific_overrides: Optional[Dict[str, ProfileSettings]] = None
    created_at: datetime
    updated_at: datetime


class ProfileCreate(BaseModel):
    """Request to create a new profile"""
    user_id: str
    name: str = Field(..., max_length=100)
    description: Optional[str] = None
    primary_condition: Optional[str] = None
    settings: ProfileSettings = ProfileSettings()
    
    class Config:
        json_schema_extra = {
            "example": {
                "user_id": "user_123",
                "name": "My ADHD Profile",
                "description": "Settings optimized for my focus needs",
                "primary_condition": "ADHD",
                "settings": {
                    "step_granularity": "very_fine",
                    "max_step_duration_minutes": 10,
                    "dopamine_boosters": True,
                    "break_reminders": True
                }
            }
        }


class ProfileUpdate(BaseModel):
    """Request to update an existing profile"""
    name: Optional[str] = None
    description: Optional[str] = None
    settings: Optional[ProfileSettings] = None


class ProfileResponse(BaseModel):
    """Response after profile creation/update"""
    id: str
    message: str
    profile: Dict[str, Any]


# ============ Gamification Schemas ============

class Badge(BaseModel):
    """Achievement badge"""
    id: str
    name: str
    icon: str
    description: str
    earned_at: Optional[datetime] = None


class UserStats(BaseModel):
    """User gamification statistics"""
    user_id: str
    total_tasks_completed: int = 0
    total_micro_wins: int = 0
    current_streak: int = 0
    longest_streak: int = 0
    total_points: int = 0
    badges: List[Badge] = []
    level: int = 1
