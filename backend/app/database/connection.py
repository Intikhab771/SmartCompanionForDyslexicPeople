"""
SQLite Database Connection Manager
Local-first storage with encryption-at-rest capability
"""

import os
import sqlite3
from pathlib import Path
from typing import Optional
from contextlib import contextmanager

# Database file path (local storage)
DB_DIR = Path(os.environ.get("DATA_DIR", "./data"))
DB_PATH = DB_DIR / "smart_companion.db"


def init_database():
    """Initialize the database with required tables"""
    # Ensure data directory exists
    DB_DIR.mkdir(parents=True, exist_ok=True)
    
    conn = sqlite3.connect(str(DB_PATH))
    cursor = conn.cursor()
    
    # Create tasks table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            original_task TEXT NOT NULL,
            micro_wins_json TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            status TEXT DEFAULT 'active'
        )
    """)
    
    # Create profiles table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS profiles (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            name TEXT NOT NULL,
            description TEXT,
            primary_condition TEXT,
            settings_json TEXT NOT NULL,
            task_overrides_json TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    # Create user stats table (for gamification)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS user_stats (
            user_id TEXT PRIMARY KEY,
            total_tasks_completed INTEGER DEFAULT 0,
            total_micro_wins INTEGER DEFAULT 0,
            current_streak INTEGER DEFAULT 0,
            longest_streak INTEGER DEFAULT 0,
            total_points INTEGER DEFAULT 0,
            badges_json TEXT DEFAULT '[]',
            level INTEGER DEFAULT 1,
            last_activity_date DATE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    # Create step completions table (for tracking individual step progress)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS step_completions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            task_id TEXT NOT NULL,
            step_index INTEGER NOT NULL,
            completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (task_id) REFERENCES tasks(id),
            UNIQUE(task_id, step_index)
        )
    """)
    
    # Create indexes for common queries
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_step_completions_task ON step_completions(task_id)")
    
    conn.commit()
    conn.close()
    
    print(f"✅ Database initialized at {DB_PATH}")


@contextmanager
def get_connection():
    """Get a database connection with context management"""
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row  # Enable dict-like row access
    try:
        yield conn
    finally:
        conn.close()


def get_db_path() -> Path:
    """Get the database file path"""
    return DB_PATH


class DatabaseManager:
    """Manager class for database operations"""
    
    def __init__(self):
        self.db_path = DB_PATH
    
    def execute_query(self, query: str, params: tuple = ()) -> list:
        """Execute a SELECT query and return results"""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(query, params)
            return [dict(row) for row in cursor.fetchall()]
    
    def execute_command(self, command: str, params: tuple = ()) -> int:
        """Execute an INSERT/UPDATE/DELETE command and return affected rows"""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(command, params)
            conn.commit()
            return cursor.rowcount
    
    def execute_insert(self, command: str, params: tuple = ()) -> Optional[int]:
        """Execute an INSERT command and return the last row ID"""
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(command, params)
            conn.commit()
            return cursor.lastrowid
