/**
 * Task Store using Zustand
 * Manages current task state and micro-wins progress
 */

import { create } from 'zustand';
import type { DecompositionResult, StepCompletionResult, MicroWin } from '../types';

interface TaskState {
  // Current task state
  currentTask: DecompositionResult | null;
  currentStepIndex: number;
  isLoading: boolean;
  error: string | null;
  
  // Completion tracking
  completedSteps: Set<number>;
  lastReward: StepCompletionResult['reward'] | null;
  showCelebration: boolean;
  
  // History
  recentTasks: DecompositionResult[];
  
  // Actions
  setCurrentTask: (task: DecompositionResult) => void;
  setCurrentStepIndex: (index: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  markStepComplete: (stepNumber: number, reward: StepCompletionResult['reward']) => void;
  nextStep: () => void;
  previousStep: () => void;
  clearCurrentTask: () => void;
  dismissCelebration: () => void;
  addToHistory: (task: DecompositionResult) => void;
}

export const useTaskStore = create<TaskState>()((set, get): TaskState => ({
  currentTask: null,
  currentStepIndex: 0,
  isLoading: false,
  error: null,
  completedSteps: new Set(),
  lastReward: null,
  showCelebration: false,
  recentTasks: [],

  setCurrentTask: (task: DecompositionResult) => set({ 
    currentTask: task, 
    currentStepIndex: 0,
    completedSteps: new Set(
      task.micro_wins
        .filter((win: MicroWin) => win.is_completed)
        .map((win: MicroWin) => win.step_number)
    ),
    error: null,
  }),

  setCurrentStepIndex: (index: number) => {
    const { currentTask } = get();
    if (currentTask && index >= 0 && index < currentTask.micro_wins.length) {
      set({ currentStepIndex: index });
    }
  },

  setLoading: (loading: boolean) => set({ isLoading: loading }),

  setError: (error: string | null) => set({ error }),

  markStepComplete: (stepNumber: number, reward: StepCompletionResult['reward']) => {
    const { completedSteps, currentTask } = get();
    const newCompleted = new Set(completedSteps);
    newCompleted.add(stepNumber);
    
    // Update the micro_wins in current task
    if (currentTask) {
      const updatedWins = currentTask.micro_wins.map((win: MicroWin) =>
        win.step_number === stepNumber 
          ? { ...win, is_completed: true }
          : win
      );
      
      set({
        completedSteps: newCompleted,
        lastReward: reward,
        showCelebration: true,
        currentTask: { ...currentTask, micro_wins: updatedWins },
      });
    }
  },

  nextStep: () => {
    const { currentStepIndex, currentTask } = get();
    if (currentTask && currentStepIndex < currentTask.micro_wins.length - 1) {
      set({ currentStepIndex: currentStepIndex + 1 });
    }
  },

  previousStep: () => {
    const { currentStepIndex } = get();
    if (currentStepIndex > 0) {
      set({ currentStepIndex: currentStepIndex - 1 });
    }
  },

  clearCurrentTask: () => set({
    currentTask: null,
    currentStepIndex: 0,
    completedSteps: new Set(),
    error: null,
  }),

  dismissCelebration: () => set({ 
    showCelebration: false,
    lastReward: null,
  }),

  addToHistory: (task: DecompositionResult) => {
    const { recentTasks } = get();
    const updated = [task, ...recentTasks.filter((t: DecompositionResult) => t.task_id !== task.task_id)].slice(0, 10);
    set({ recentTasks: updated });
  },
}));
