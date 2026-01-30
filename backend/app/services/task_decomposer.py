"""
Task Decomposer Service
Uses LLM to break down high-level tasks into micro-wins
"""

import os
import json
import asyncio
from typing import List, Optional, Dict, Any
from openai import AsyncOpenAI
from app.models.schemas import MicroWin, NeuroProfile, StepGranularity


class TaskDecomposer:
    """
    AI-powered task decomposition engine.
    Converts overwhelming goals into manageable micro-wins.
    """
    
    # Granularity to step count mapping
    GRANULARITY_MAP = {
        StepGranularity.COARSE: (3, 5),
        StepGranularity.MODERATE: (5, 8),
        StepGranularity.FINE: (8, 12),
        StepGranularity.VERY_FINE: (12, 20)
    }
    
    # Icons for different task types
    TASK_ICONS = {
        "cleaning": ["🧹", "🧽", "🪣", "✨", "🧴"],
        "cooking": ["🍳", "🥘", "🔪", "🥄", "👨‍🍳"],
        "organizing": ["📦", "📁", "🗂️", "📋", "✅"],
        "exercise": ["🏃", "💪", "🧘", "🚴", "⭐"],
        "work": ["💻", "📝", "📊", "🎯", "✔️"],
        "self_care": ["🛁", "💆", "😊", "🌟", "💫"],
        "default": ["✨", "🎯", "✅", "⭐", "🌟"]
    }
    
    def __init__(self):
        """Initialize the decomposer with OpenAI client"""
        self.client = AsyncOpenAI(
            api_key=os.environ.get("OPENAI_API_KEY", "demo-key")
        )
        self.model = os.environ.get("OPENAI_MODEL", "gpt-4o-mini")
    
    async def decompose(
        self,
        task: str,
        profile: Optional[NeuroProfile] = None,
        context: Optional[str] = None
    ) -> List[MicroWin]:
        """
        Decompose a task into micro-wins using LLM.
        
        Args:
            task: The high-level task to decompose
            profile: Optional user profile for personalization
            context: Additional context about the task or user
            
        Returns:
            List of MicroWin objects representing granular steps
        """
        # Build the system prompt based on profile
        system_prompt = self._build_system_prompt(profile)
        
        # Build the user prompt
        user_prompt = self._build_user_prompt(task, profile, context)
        
        try:
            # Call LLM with timeout for 5-second requirement
            response = await asyncio.wait_for(
                self._call_llm(system_prompt, user_prompt),
                timeout=4.5  # Leave buffer for processing
            )
            
            # Parse the response into MicroWins
            micro_wins = self._parse_response(response, profile)
            
            return micro_wins
            
        except asyncio.TimeoutError:
            # Fallback to cached/template response if LLM is slow
            return self._fallback_decomposition(task, profile)
        except Exception as e:
            # Log error and use fallback
            print(f"LLM error: {e}")
            return self._fallback_decomposition(task, profile)
    
    def _build_system_prompt(self, profile: Optional[NeuroProfile]) -> str:
        """Build the system prompt for the LLM based on user profile"""
        
        base_prompt = """You are an expert executive function coach specializing in helping neurodiverse individuals (ADHD, Autism, Dyslexia) overcome task paralysis.

Your job is to break down tasks into "Micro-Wins" - tiny, non-intimidating, immediately actionable steps that feel achievable.

CRITICAL RULES:
1. Each step must be completable in 1-15 minutes maximum
2. Each step must be CONCRETE and SPECIFIC - no vague instructions
3. Each step should feel like a small victory when completed
4. Use action verbs at the start of each step
5. Include sensory-friendly considerations when relevant
6. Add encouraging tips to maintain momentum

OUTPUT FORMAT:
Return a JSON array of steps with this structure:
[
  {
    "step_number": 1,
    "title": "Short action title (max 50 chars)",
    "description": "Detailed but concise instructions",
    "estimated_minutes": 5,
    "icon": "relevant emoji",
    "tips": ["Encouraging tip 1", "Tip 2"],
    "sensory_notes": "Optional sensory consideration"
  }
]
"""
        
        if profile and profile.settings:
            settings = profile.settings
            
            # Add granularity guidance
            min_steps, max_steps = self.GRANULARITY_MAP.get(
                settings.step_granularity,
                (8, 12)
            )
            base_prompt += f"\n\nGRANULARITY: Break this into {min_steps}-{max_steps} steps."
            
            # Add time constraints
            if settings.max_step_duration_minutes:
                base_prompt += f"\nMAX STEP DURATION: Each step must be under {settings.max_step_duration_minutes} minutes."
            
            # Add specific needs
            if settings.explicit_instructions:
                base_prompt += "\nBe VERY explicit with instructions - assume nothing is obvious."
            
            if settings.sensory_considerations:
                base_prompt += "\nInclude sensory notes (lighting, noise, textures) for each step."
            
            if settings.short_sentences:
                base_prompt += "\nUse short, simple sentences. Avoid complex vocabulary."
            
            if settings.break_reminders:
                freq = settings.break_frequency_steps
                base_prompt += f"\nInclude a break reminder every {freq} steps."
        
        return base_prompt
    
    def _build_user_prompt(
        self,
        task: str,
        profile: Optional[NeuroProfile],
        context: Optional[str]
    ) -> str:
        """Build the user prompt for the LLM"""
        
        prompt = f"Break down this task into micro-wins:\n\nTASK: {task}"
        
        if context:
            prompt += f"\n\nADDITIONAL CONTEXT: {context}"
        
        if profile:
            if profile.primary_condition:
                prompt += f"\n\nUSER NEEDS: Optimized for {profile.primary_condition}"
            if profile.description:
                prompt += f"\nPROFILE NOTE: {profile.description}"
        
        prompt += "\n\nRemember: Each step should feel like a small, achievable win!"
        
        return prompt
    
    async def _call_llm(self, system_prompt: str, user_prompt: str) -> str:
        """Make the actual LLM API call"""
        
        response = await self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.7,
            max_tokens=2000,
            response_format={"type": "json_object"}
        )
        
        return response.choices[0].message.content
    
    def _parse_response(
        self,
        response: str,
        profile: Optional[NeuroProfile]
    ) -> List[MicroWin]:
        """Parse LLM response into MicroWin objects"""
        
        try:
            data = json.loads(response)
            
            # Handle both direct array and wrapped object
            steps = data if isinstance(data, list) else data.get("steps", data.get("micro_wins", []))
            
            micro_wins = []
            for i, step in enumerate(steps):
                win = MicroWin(
                    step_number=step.get("step_number", i + 1),
                    title=step.get("title", f"Step {i + 1}"),
                    description=step.get("description", ""),
                    estimated_minutes=min(step.get("estimated_minutes", 5), 60),
                    icon=step.get("icon", "✨"),
                    tips=step.get("tips", []),
                    sensory_notes=step.get("sensory_notes")
                )
                micro_wins.append(win)
            
            return micro_wins
            
        except json.JSONDecodeError:
            return self._fallback_decomposition("task", profile)
    
    def _fallback_decomposition(
        self,
        task: str,
        profile: Optional[NeuroProfile]
    ) -> List[MicroWin]:
        """Provide fallback decomposition when LLM is unavailable"""
        
        # Generic but helpful fallback structure
        return [
            MicroWin(
                step_number=1,
                title="Prepare your space",
                description=f"Find a comfortable spot where you'll work on: {task[:50]}...",
                estimated_minutes=2,
                icon="🎯",
                tips=["Take a deep breath", "You've got this!"]
            ),
            MicroWin(
                step_number=2,
                title="Gather what you need",
                description="Collect any materials or tools you might need for this task.",
                estimated_minutes=3,
                icon="📦",
                tips=["Don't worry about getting everything perfect"]
            ),
            MicroWin(
                step_number=3,
                title="Start with the smallest piece",
                description="Pick the tiniest, easiest part of this task and do just that.",
                estimated_minutes=5,
                icon="✨",
                tips=["Small progress is still progress!"]
            ),
            MicroWin(
                step_number=4,
                title="Take a moment",
                description="Pause and acknowledge what you've done. You're making progress!",
                estimated_minutes=1,
                icon="💫",
                tips=["Celebrate this micro-win!"]
            ),
            MicroWin(
                step_number=5,
                title="Continue with the next piece",
                description="Move to the next small, manageable part of the task.",
                estimated_minutes=5,
                icon="🌟",
                tips=["One step at a time"]
            )
        ]
    
    def _detect_task_type(self, task: str) -> str:
        """Detect the type of task for appropriate icon selection"""
        
        task_lower = task.lower()
        
        if any(word in task_lower for word in ["clean", "wash", "scrub", "tidy", "dust"]):
            return "cleaning"
        elif any(word in task_lower for word in ["cook", "bake", "meal", "food", "recipe"]):
            return "cooking"
        elif any(word in task_lower for word in ["organize", "sort", "file", "arrange"]):
            return "organizing"
        elif any(word in task_lower for word in ["exercise", "workout", "run", "gym", "yoga"]):
            return "exercise"
        elif any(word in task_lower for word in ["work", "project", "report", "email", "meeting"]):
            return "work"
        elif any(word in task_lower for word in ["self", "care", "relax", "rest", "meditate"]):
            return "self_care"
        else:
            return "default"
