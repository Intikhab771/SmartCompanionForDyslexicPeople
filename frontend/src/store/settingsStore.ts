/**
 * Settings Store using Zustand
 * Manages accessibility settings and user preferences
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FontPreference, StepGranularity } from '../types';

interface SettingsState {
  // Display settings
  fontPreference: FontPreference;
  highContrast: boolean;
  reduceMotion: boolean;
  useIcons: boolean;
  
  // Task decomposition settings
  stepGranularity: StepGranularity;
  maxStepDuration: number;
  showTimeEstimates: boolean;
  showBreakReminders: boolean;
  breakFrequency: number;
  
  // Gamification settings
  dopamineBoosters: boolean;
  showStreak: boolean;
  hapticFeedback: boolean;
  celebrationIntensity: 'low' | 'medium' | 'high';
  
  // Content settings
  shortSentences: boolean;
  explicitInstructions: boolean;
  includeTips: boolean;
  audioSupport: boolean;
  sensoryConsiderations: boolean;
  
  // User info
  userId: string;
  activeProfileId: string | null;
  
  // Actions
  setFontPreference: (font: FontPreference) => void;
  setHighContrast: (enabled: boolean) => void;
  setReduceMotion: (enabled: boolean) => void;
  setStepGranularity: (granularity: StepGranularity) => void;
  setMaxStepDuration: (minutes: number) => void;
  setDopamineBoosters: (enabled: boolean) => void;
  setCelebrationIntensity: (intensity: 'low' | 'medium' | 'high') => void;
  setActiveProfile: (profileId: string | null) => void;
  resetToDefaults: () => void;
}

const defaultSettings = {
  fontPreference: 'default' as FontPreference,
  highContrast: false,
  reduceMotion: false,
  useIcons: true,
  stepGranularity: 'fine' as StepGranularity,
  maxStepDuration: 15,
  showTimeEstimates: true,
  showBreakReminders: true,
  breakFrequency: 3,
  dopamineBoosters: true,
  showStreak: true,
  hapticFeedback: true,
  celebrationIntensity: 'medium' as const,
  shortSentences: true,
  explicitInstructions: true,
  includeTips: true,
  audioSupport: false,
  sensoryConsiderations: false,
  userId: `user_${Math.random().toString(36).substr(2, 9)}`,
  activeProfileId: null,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set): SettingsState => ({
      ...defaultSettings,
      
      setFontPreference: (font: FontPreference) => set({ fontPreference: font }),
      setHighContrast: (enabled: boolean) => set({ highContrast: enabled }),
      setReduceMotion: (enabled: boolean) => set({ reduceMotion: enabled }),
      setStepGranularity: (granularity: StepGranularity) => set({ stepGranularity: granularity }),
      setMaxStepDuration: (minutes: number) => set({ maxStepDuration: minutes }),
      setDopamineBoosters: (enabled: boolean) => set({ dopamineBoosters: enabled }),
      setCelebrationIntensity: (intensity: 'low' | 'medium' | 'high') => set({ celebrationIntensity: intensity }),
      setActiveProfile: (profileId: string | null) => set({ activeProfileId: profileId }),
      resetToDefaults: () => set(defaultSettings),
    }),
    {
      name: 'smart-companion-settings',
    }
  )
);
