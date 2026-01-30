"""
Task Decomposition Router
Handles breaking down high-level goals into micro-wins
"""

import time
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List

from app.services.task_decomposer import TaskDecomposer
from app.services.safeguard import SafeguardLayer
from app.database.repositories import TaskRepository, ProfileRepository
from app.models.schemas import (
    TaskRequest,
    TaskResponse,
    MicroWin,
    DecompositionResult
)

router = APIRouter()


@router.post("/decompose", response_model=DecompositionResult)
async def decompose_task(request: TaskRequest):
    """
    Decompose a high-level task into micro-wins.
    Must return results in < 5 seconds (performance requirement).
    """
    start_time = time.time()
    
    try:
        # Initialize services
        safeguard = SafeguardLayer()
        decomposer = TaskDecomposer()
        task_repo = TaskRepository()
        profile_repo = ProfileRepository()
        
        # Get user profile for personalization (if exists)
        profile = None
        if request.profile_id:
            profile = profile_repo.get_by_id(request.profile_id)
        
        # Sanitize input - remove PII before sending to LLM
        sanitized_input, pii_map = safeguard.mask_pii(request.task_description)
        
        # Decompose task using LLM
        micro_wins = await decomposer.decompose(
            task=sanitized_input,
            profile=profile,
            context=request.context
        )
        
        # Restore any masked content for storage (encrypted)
        restored_wins = [
            safeguard.restore_pii(win, pii_map) for win in micro_wins
        ]
        
        # Store the task (encrypted)
        task_id = task_repo.create_task(
            user_id=request.user_id,
            original_task=safeguard.encrypt(request.task_description),
            micro_wins=restored_wins
        )
        
        elapsed_time = time.time() - start_time
        
        return DecompositionResult(
            task_id=task_id,
            original_task=request.task_description,
            micro_wins=restored_wins,
            total_steps=len(restored_wins),
            estimated_total_time=sum(win.estimated_minutes for win in restored_wins),
            processing_time_ms=int(elapsed_time * 1000)
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{task_id}")
async def get_task(task_id: str):
    """Retrieve a specific task and its micro-wins"""
    task_repo = TaskRepository()
    safeguard = SafeguardLayer()
    
    task = task_repo.get_by_id(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Decrypt task data before returning
    task["original_task"] = safeguard.decrypt(task["original_task"])
    return task


@router.patch("/{task_id}/steps/{step_index}/complete")
async def complete_step(task_id: str, step_index: int):
    """Mark a micro-win step as completed"""
    task_repo = TaskRepository()
    
    success = task_repo.complete_step(task_id, step_index)
    if not success:
        raise HTTPException(status_code=404, detail="Task or step not found")
    
    # Return gamification data
    stats = task_repo.get_completion_stats(task_id)
    
    return {
        "success": True,
        "step_completed": step_index,
        "stats": stats,
        "reward": _calculate_reward(stats)
    }


def _calculate_reward(stats: dict) -> dict:
    """Calculate gamification rewards based on completion stats"""
    rewards = {
        "points_earned": 10,
        "streak_bonus": 0,
        "badges": []
    }
    
    if stats.get("streak", 0) >= 3:
        rewards["streak_bonus"] = stats["streak"] * 5
        
    if stats.get("total_completed", 0) == 1:
        rewards["badges"].append({
            "id": "first_win",
            "name": "First Micro-Win!",
            "icon": "🎯"
        })
    
    if stats.get("task_complete", False):
        rewards["badges"].append({
            "id": "task_master",
            "name": "Task Complete!",
            "icon": "🏆"
        })
        rewards["points_earned"] += 50
        
    return rewards


@router.get("/user/{user_id}/history")
async def get_user_tasks(user_id: str, limit: int = 10):
    """Get task history for a user"""
    task_repo = TaskRepository()
    safeguard = SafeguardLayer()
    
    tasks = task_repo.get_by_user(user_id, limit)
    
    # Decrypt task descriptions
    for task in tasks:
        task["original_task"] = safeguard.decrypt(task["original_task"])
    
    return {"tasks": tasks, "count": len(tasks)}
