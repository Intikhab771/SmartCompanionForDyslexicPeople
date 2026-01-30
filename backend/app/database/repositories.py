"""
Database Repositories
Clean data access layer for tasks, profiles, and user stats
"""

import json
import uuid
from datetime import datetime, date
from typing import List, Optional, Dict, Any

from app.database.connection import get_connection
from app.models.schemas import (
    MicroWin, 
    NeuroProfile, 
    ProfileCreate, 
    ProfileUpdate,
    ProfileSettings,
    Badge
)


class TaskRepository:
    """Repository for task-related database operations"""
    
    def create_task(
        self,
        user_id: Optional[str],
        original_task: str,
        micro_wins: List[MicroWin]
    ) -> str:
        """Create a new task with its micro-wins"""
        task_id = f"task_{uuid.uuid4().hex[:12]}"
        
        # Serialize micro-wins to JSON
        micro_wins_json = json.dumps([win.model_dump() for win in micro_wins])
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO tasks (id, user_id, original_task, micro_wins_json)
                VALUES (?, ?, ?, ?)
            """, (task_id, user_id, original_task, micro_wins_json))
            conn.commit()
        
        return task_id
    
    def get_by_id(self, task_id: str) -> Optional[Dict[str, Any]]:
        """Get a task by its ID"""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT id, user_id, original_task, micro_wins_json, 
                       created_at, updated_at, status
                FROM tasks WHERE id = ?
            """, (task_id,))
            row = cursor.fetchone()
            
            if not row:
                return None
            
            task = dict(row)
            task["micro_wins"] = json.loads(task.pop("micro_wins_json"))
            
            # Get completion status for each step
            cursor.execute("""
                SELECT step_index FROM step_completions WHERE task_id = ?
            """, (task_id,))
            completed_steps = {row["step_index"] for row in cursor.fetchall()}
            
            for win in task["micro_wins"]:
                win["is_completed"] = win["step_number"] in completed_steps
            
            return task
    
    def get_by_user(self, user_id: str, limit: int = 10) -> List[Dict[str, Any]]:
        """Get tasks for a specific user"""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT id, user_id, original_task, micro_wins_json,
                       created_at, updated_at, status
                FROM tasks 
                WHERE user_id = ?
                ORDER BY created_at DESC
                LIMIT ?
            """, (user_id, limit))
            
            tasks = []
            for row in cursor.fetchall():
                task = dict(row)
                task["micro_wins"] = json.loads(task.pop("micro_wins_json"))
                tasks.append(task)
            
            return tasks
    
    def complete_step(self, task_id: str, step_index: int) -> bool:
        """Mark a step as completed"""
        with get_connection() as conn:
            cursor = conn.cursor()
            
            # Check if task exists
            cursor.execute("SELECT id, user_id FROM tasks WHERE id = ?", (task_id,))
            task = cursor.fetchone()
            if not task:
                return False
            
            # Insert completion (ignore if already completed)
            try:
                cursor.execute("""
                    INSERT OR IGNORE INTO step_completions (task_id, step_index)
                    VALUES (?, ?)
                """, (task_id, step_index))
                
                # Update user stats
                if task["user_id"]:
                    self._update_user_stats(conn, task["user_id"])
                
                conn.commit()
                return True
            except Exception:
                return False
    
    def _update_user_stats(self, conn, user_id: str):
        """Update user gamification stats after completing a step"""
        cursor = conn.cursor()
        
        today = date.today().isoformat()
        
        # Get or create user stats
        cursor.execute("SELECT * FROM user_stats WHERE user_id = ?", (user_id,))
        stats = cursor.fetchone()
        
        if not stats:
            cursor.execute("""
                INSERT INTO user_stats (user_id, total_micro_wins, current_streak, 
                                        total_points, last_activity_date)
                VALUES (?, 1, 1, 10, ?)
            """, (user_id, today))
        else:
            # Update stats
            new_micro_wins = stats["total_micro_wins"] + 1
            new_points = stats["total_points"] + 10
            
            # Update streak
            last_activity = stats["last_activity_date"]
            if last_activity == today:
                new_streak = stats["current_streak"]
            elif last_activity == str(date.today().replace(day=date.today().day - 1)):
                new_streak = stats["current_streak"] + 1
            else:
                new_streak = 1
            
            longest_streak = max(new_streak, stats["longest_streak"])
            
            cursor.execute("""
                UPDATE user_stats 
                SET total_micro_wins = ?, current_streak = ?, longest_streak = ?,
                    total_points = ?, last_activity_date = ?, updated_at = CURRENT_TIMESTAMP
                WHERE user_id = ?
            """, (new_micro_wins, new_streak, longest_streak, new_points, today, user_id))
    
    def get_completion_stats(self, task_id: str) -> Dict[str, Any]:
        """Get completion statistics for a task"""
        with get_connection() as conn:
            cursor = conn.cursor()
            
            # Get task
            cursor.execute("""
                SELECT micro_wins_json, user_id FROM tasks WHERE id = ?
            """, (task_id,))
            task = cursor.fetchone()
            
            if not task:
                return {}
            
            micro_wins = json.loads(task["micro_wins_json"])
            total_steps = len(micro_wins)
            
            # Count completed steps
            cursor.execute("""
                SELECT COUNT(*) as count FROM step_completions WHERE task_id = ?
            """, (task_id,))
            completed = cursor.fetchone()["count"]
            
            # Get user streak if available
            streak = 0
            if task["user_id"]:
                cursor.execute("""
                    SELECT current_streak FROM user_stats WHERE user_id = ?
                """, (task["user_id"],))
                stats = cursor.fetchone()
                if stats:
                    streak = stats["current_streak"]
            
            return {
                "total_steps": total_steps,
                "completed_steps": completed,
                "progress_percent": round((completed / total_steps) * 100, 1) if total_steps > 0 else 0,
                "task_complete": completed >= total_steps,
                "streak": streak
            }


class ProfileRepository:
    """Repository for neuro-profile database operations"""
    
    def create(self, profile: ProfileCreate) -> str:
        """Create a new profile"""
        profile_id = f"profile_{uuid.uuid4().hex[:12]}"
        
        settings_json = json.dumps(profile.settings.model_dump())
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO profiles (id, user_id, name, description, 
                                      primary_condition, settings_json)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                profile_id,
                profile.user_id,
                profile.name,
                profile.description,
                profile.primary_condition,
                settings_json
            ))
            conn.commit()
        
        return profile_id
    
    def get_by_id(self, profile_id: str) -> Optional[NeuroProfile]:
        """Get a profile by its ID"""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM profiles WHERE id = ?
            """, (profile_id,))
            row = cursor.fetchone()
            
            if not row:
                return None
            
            return self._row_to_profile(row)
    
    def get_by_user(self, user_id: str) -> List[NeuroProfile]:
        """Get all profiles for a user"""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM profiles WHERE user_id = ?
                ORDER BY created_at DESC
            """, (user_id,))
            
            return [self._row_to_profile(row) for row in cursor.fetchall()]
    
    def update(self, profile_id: str, updates: ProfileUpdate) -> bool:
        """Update an existing profile"""
        with get_connection() as conn:
            cursor = conn.cursor()
            
            # Build update query dynamically
            update_parts = []
            params = []
            
            if updates.name is not None:
                update_parts.append("name = ?")
                params.append(updates.name)
            
            if updates.description is not None:
                update_parts.append("description = ?")
                params.append(updates.description)
            
            if updates.settings is not None:
                update_parts.append("settings_json = ?")
                params.append(json.dumps(updates.settings.model_dump()))
            
            if not update_parts:
                return True  # Nothing to update
            
            update_parts.append("updated_at = CURRENT_TIMESTAMP")
            params.append(profile_id)
            
            query = f"UPDATE profiles SET {', '.join(update_parts)} WHERE id = ?"
            cursor.execute(query, tuple(params))
            conn.commit()
            
            return cursor.rowcount > 0
    
    def delete(self, profile_id: str) -> bool:
        """Delete a profile"""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM profiles WHERE id = ?", (profile_id,))
            conn.commit()
            return cursor.rowcount > 0
    
    def _row_to_profile(self, row) -> NeuroProfile:
        """Convert a database row to a NeuroProfile object"""
        settings_dict = json.loads(row["settings_json"])
        settings = ProfileSettings(**settings_dict)
        
        task_overrides = None
        if row["task_overrides_json"]:
            overrides_dict = json.loads(row["task_overrides_json"])
            task_overrides = {
                k: ProfileSettings(**v) for k, v in overrides_dict.items()
            }
        
        return NeuroProfile(
            id=row["id"],
            user_id=row["user_id"],
            name=row["name"],
            description=row["description"],
            primary_condition=row["primary_condition"],
            settings=settings,
            task_specific_overrides=task_overrides,
            created_at=datetime.fromisoformat(row["created_at"]),
            updated_at=datetime.fromisoformat(row["updated_at"])
        )


class UserStatsRepository:
    """Repository for user gamification statistics"""
    
    def get_stats(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Get user statistics"""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM user_stats WHERE user_id = ?", (user_id,))
            row = cursor.fetchone()
            
            if not row:
                return None
            
            stats = dict(row)
            stats["badges"] = json.loads(stats.pop("badges_json"))
            return stats
    
    def add_badge(self, user_id: str, badge: Badge) -> bool:
        """Add a badge to user's collection"""
        with get_connection() as conn:
            cursor = conn.cursor()
            
            # Get current badges
            cursor.execute("SELECT badges_json FROM user_stats WHERE user_id = ?", (user_id,))
            row = cursor.fetchone()
            
            if not row:
                return False
            
            badges = json.loads(row["badges_json"])
            
            # Check if badge already exists
            if not any(b["id"] == badge.id for b in badges):
                badge_dict = badge.model_dump()
                badge_dict["earned_at"] = datetime.now().isoformat()
                badges.append(badge_dict)
                
                cursor.execute("""
                    UPDATE user_stats SET badges_json = ?, updated_at = CURRENT_TIMESTAMP
                    WHERE user_id = ?
                """, (json.dumps(badges), user_id))
                conn.commit()
            
            return True
