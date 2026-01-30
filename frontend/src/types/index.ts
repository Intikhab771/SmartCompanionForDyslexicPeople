/**
 * TypeScript types for Smart Companion
 */

export type FontPreference = 'default' | 'OpenDyslexic' | 'Lexend';

export type StepGranularity = 'coarse' | 'moderate' | 'fine' | 'very_fine';

export interface MicroWin {
  step_number: number;
  title: string;
  description: string;
  estimated_minutes: number;
  is_completed: boolean;
  icon?: string;
  tips?: string[];
  sensory_notes?: string;
}

export interface TaskRequest {
  task_description: string;
  user_id?: string;
  profile_id?: string;
  context?: string;
}

export interface DecompositionResult {
  task_id: string;
  original_task: string;
  micro_wins: MicroWin[];
  total_steps: number;
  estimated_total_time: number;
  processing_time_ms: number;
}

export interface ProfileSettings {
  step_granularity: StepGranularity;
  max_step_duration_minutes: number;
  time_estimates: boolean;
  break_reminders: boolean;
  break_frequency_steps: number;
  font_preference: FontPreference;
  high_contrast: boolean;
  use_icons: boolean;
  short_sentences: boolean;
  explicit_instructions: boolean;
  include_tips: boolean;
  dopamine_boosters: boolean;
  show_streak: boolean;
  haptic_feedback: boolean;
  celebration_intensity: 'low' | 'medium' | 'high';
  audio_support: boolean;
  sensory_considerations: boolean;
  change_warnings: boolean;
  routine_friendly: boolean;
}

export interface NeuroProfile {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  primary_condition?: string;
  settings: ProfileSettings;
  created_at: string;
  updated_at: string;
}

export interface ProfileCreate {
  user_id: string;
  name: string;
  description?: string;
  primary_condition?: string;
  settings: Partial<ProfileSettings>;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description?: string;
  earned_at?: string;
}

export interface StepCompletionResult {
  success: boolean;
  step_completed: number;
  stats: {
    total_steps: number;
    completed_steps: number;
    progress_percent: number;
    task_complete: boolean;
    streak: number;
  };
  reward: {
    points_earned: number;
    streak_bonus: number;
    badges: Badge[];
  };
}

export interface UserStats {
  user_id: string;
  total_tasks_completed: number;
  total_micro_wins: number;
  current_streak: number;
  longest_streak: number;
  total_points: number;
  badges: Badge[];
  level: number;
}
