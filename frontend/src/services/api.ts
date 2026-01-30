/**
 * API Service for Smart Companion Backend
 */

import axios from 'axios';
import type { 
  TaskRequest, 
  DecompositionResult, 
  ProfileCreate, 
  NeuroProfile,
  StepCompletionResult 
} from '../types';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Task API
export const taskApi = {
  /**
   * Decompose a task into micro-wins
   */
  decompose: async (request: TaskRequest): Promise<DecompositionResult> => {
    const response = await api.post('/tasks/decompose', request);
    return response.data;
  },

  /**
   * Get a specific task by ID
   */
  getTask: async (taskId: string): Promise<DecompositionResult> => {
    const response = await api.get(`/tasks/${taskId}`);
    return response.data;
  },

  /**
   * Mark a step as completed
   */
  completeStep: async (taskId: string, stepIndex: number): Promise<StepCompletionResult> => {
    const response = await api.patch(`/tasks/${taskId}/steps/${stepIndex}/complete`);
    return response.data;
  },

  /**
   * Get task history for a user
   */
  getUserTasks: async (userId: string, limit = 10): Promise<{ tasks: DecompositionResult[], count: number }> => {
    const response = await api.get(`/tasks/user/${userId}/history`, { params: { limit } });
    return response.data;
  },
};

// Profile API
export const profileApi = {
  /**
   * Create a new neuro-profile
   */
  create: async (profile: ProfileCreate): Promise<{ id: string; message: string }> => {
    const response = await api.post('/profiles/', profile);
    return response.data;
  },

  /**
   * Get a specific profile
   */
  getProfile: async (profileId: string): Promise<NeuroProfile> => {
    const response = await api.get(`/profiles/${profileId}`);
    return response.data;
  },

  /**
   * Get all profiles for a user
   */
  getUserProfiles: async (userId: string): Promise<NeuroProfile[]> => {
    const response = await api.get(`/profiles/user/${userId}`);
    return response.data;
  },

  /**
   * Update an existing profile
   */
  update: async (profileId: string, updates: Partial<ProfileCreate>): Promise<{ id: string; message: string }> => {
    const response = await api.put(`/profiles/${profileId}`, updates);
    return response.data;
  },

  /**
   * Delete a profile
   */
  delete: async (profileId: string): Promise<{ message: string }> => {
    const response = await api.delete(`/profiles/${profileId}`);
    return response.data;
  },

  /**
   * Get preset profile templates
   */
  getPresets: async (): Promise<{ presets: any[] }> => {
    const response = await api.get('/profiles/presets/list');
    return response.data;
  },
};

// Health check
export const healthCheck = async (): Promise<{ status: string }> => {
  const response = await api.get('/health');
  return response.data;
};

export default api;
