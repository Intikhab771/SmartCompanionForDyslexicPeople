"""
Neuro-Profile Management Router
Handles user preference profiles for personalized task decomposition
"""

from fastapi import APIRouter, HTTPException
from typing import List

from app.database.repositories import ProfileRepository
from app.models.schemas import (
    NeuroProfile,
    ProfileCreate,
    ProfileUpdate,
    ProfileResponse
)

router = APIRouter()


@router.post("/", response_model=ProfileResponse)
async def create_profile(profile: ProfileCreate):
    """
    Create a new neuro-profile with specific preferences.
    Profiles help personalize task decomposition based on individual needs.
    """
    profile_repo = ProfileRepository()
    
    profile_id = profile_repo.create(profile)
    
    return ProfileResponse(
        id=profile_id,
        message="Profile created successfully",
        profile=profile.model_dump()
    )


@router.get("/{profile_id}", response_model=NeuroProfile)
async def get_profile(profile_id: str):
    """Retrieve a specific neuro-profile"""
    profile_repo = ProfileRepository()
    
    profile = profile_repo.get_by_id(profile_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    return profile


@router.put("/{profile_id}", response_model=ProfileResponse)
async def update_profile(profile_id: str, updates: ProfileUpdate):
    """Update an existing neuro-profile"""
    profile_repo = ProfileRepository()
    
    success = profile_repo.update(profile_id, updates)
    if not success:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    updated_profile = profile_repo.get_by_id(profile_id)
    
    return ProfileResponse(
        id=profile_id,
        message="Profile updated successfully",
        profile=updated_profile
    )


@router.delete("/{profile_id}")
async def delete_profile(profile_id: str):
    """Delete a neuro-profile"""
    profile_repo = ProfileRepository()
    
    success = profile_repo.delete(profile_id)
    if not success:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    return {"message": "Profile deleted successfully"}


@router.get("/user/{user_id}", response_model=List[NeuroProfile])
async def get_user_profiles(user_id: str):
    """Get all profiles for a specific user"""
    profile_repo = ProfileRepository()
    
    profiles = profile_repo.get_by_user(user_id)
    return profiles


@router.get("/presets/list")
async def get_preset_profiles():
    """
    Get preset profile templates for common neurodiverse needs.
    Users can use these as starting points for their own profiles.
    """
    return {
        "presets": [
            {
                "id": "adhd_default",
                "name": "ADHD Support",
                "description": "Optimized for focus challenges and time blindness",
                "settings": {
                    "step_granularity": "very_fine",
                    "time_estimates": True,
                    "break_reminders": True,
                    "dopamine_boosters": True,
                    "max_step_duration_minutes": 10
                }
            },
            {
                "id": "autism_default", 
                "name": "Autism Support",
                "description": "Clear structure with detailed instructions",
                "settings": {
                    "step_granularity": "detailed",
                    "explicit_instructions": True,
                    "change_warnings": True,
                    "sensory_considerations": True,
                    "routine_friendly": True
                }
            },
            {
                "id": "dyslexia_default",
                "name": "Dyslexia Support",
                "description": "Visual-friendly with accessible formatting",
                "settings": {
                    "step_granularity": "moderate",
                    "use_icons": True,
                    "short_sentences": True,
                    "audio_support": True,
                    "font_preference": "OpenDyslexic"
                }
            },
            {
                "id": "combined_default",
                "name": "Combined Support",
                "description": "Balanced settings for multiple conditions",
                "settings": {
                    "step_granularity": "fine",
                    "time_estimates": True,
                    "use_icons": True,
                    "break_reminders": True,
                    "explicit_instructions": True,
                    "dopamine_boosters": True
                }
            }
        ]
    }
