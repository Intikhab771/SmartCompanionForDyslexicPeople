/**
 * Profile Page
 * Manage neuro-profiles for personalized task decomposition
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, User, Check, Trash2, Loader2 } from 'lucide-react';
import { profileApi } from '../services/api';
import { useSettingsStore } from '../store/settingsStore';
import type { NeuroProfile, ProfileCreate } from '../types';

export default function ProfilePage() {
  const { userId, activeProfileId, setActiveProfile } = useSettingsStore();
  const [profiles, setProfiles] = useState<NeuroProfile[]>([]);
  const [presets, setPresets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileCondition, setNewProfileCondition] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    loadData();
  }, [userId]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [userProfiles, presetData] = await Promise.all([
        profileApi.getUserProfiles(userId),
        profileApi.getPresets(),
      ]);
      setProfiles(userProfiles);
      setPresets(presetData.presets);
    } catch (error) {
      console.error('Failed to load profiles:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;

    setIsCreating(true);
    try {
      const profileData: ProfileCreate = {
        user_id: userId,
        name: newProfileName.trim(),
        primary_condition: newProfileCondition || undefined,
        settings: {},
      };

      await profileApi.create(profileData);
      await loadData();
      setShowCreate(false);
      setNewProfileName('');
      setNewProfileCondition('');
    } catch (error) {
      console.error('Failed to create profile:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteProfile = async (profileId: string) => {
    if (!confirm('Are you sure you want to delete this profile?')) return;

    try {
      await profileApi.delete(profileId);
      if (activeProfileId === profileId) {
        setActiveProfile(null);
      }
      await loadData();
    } catch (error) {
      console.error('Failed to delete profile:', error);
    }
  };

  const handleCreateFromPreset = async (preset: any) => {
    setIsCreating(true);
    try {
      const profileData: ProfileCreate = {
        user_id: userId,
        name: preset.name,
        description: preset.description,
        primary_condition: preset.id.split('_')[0].toUpperCase(),
        settings: preset.settings,
      };

      await profileApi.create(profileData);
      await loadData();
    } catch (error) {
      console.error('Failed to create profile from preset:', error);
    } finally {
      setIsCreating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Neuro-Profiles</h1>
        <p className="text-gray-600">
          Create profiles to personalize how tasks are broken down for your needs.
        </p>
      </div>

      {/* Active Profile Indicator */}
      {activeProfileId && (
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-medium text-primary-900">Active Profile</p>
              <p className="text-sm text-primary-600">
                {profiles.find(p => p.id === activeProfileId)?.name || 'Unknown'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveProfile(null)}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            Clear
          </button>
        </div>
      )}

      {/* Your Profiles */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Your Profiles</h2>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="btn-secondary flex items-center gap-2 py-2"
          >
            <Plus className="w-4 h-4" />
            New Profile
          </button>
        </div>

        {/* Create Profile Form */}
        {showCreate && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            onSubmit={handleCreateProfile}
            className="card mb-4 border-2 border-primary-200"
          >
            <h3 className="font-medium text-gray-900 mb-4">Create New Profile</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Profile Name
                </label>
                <input
                  type="text"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  placeholder="e.g., My ADHD Profile"
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Primary Condition (optional)
                </label>
                <select
                  value={newProfileCondition}
                  onChange={(e) => setNewProfileCondition(e.target.value)}
                  className="input"
                >
                  <option value="">Select...</option>
                  <option value="ADHD">ADHD</option>
                  <option value="Autism">Autism</option>
                  <option value="Dyslexia">Dyslexia</option>
                  <option value="Combined">Combined</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isCreating}
                  className="btn-primary flex-1"
                >
                  {isCreating ? (
                    <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                  ) : (
                    'Create Profile'
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.form>
        )}

        {/* Profile List */}
        {profiles.length === 0 ? (
          <div className="card text-center py-8 text-gray-500">
            <User className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No profiles yet. Create one or use a preset below!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {profiles.map((profile) => (
              <motion.div
                key={profile.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`card flex items-center justify-between border-2 transition-colors ${
                  activeProfileId === profile.id
                    ? 'border-primary-400 bg-primary-50'
                    : 'border-transparent hover:border-gray-200'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                    <User className="w-6 h-6 text-gray-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{profile.name}</h3>
                    <p className="text-sm text-gray-500">
                      {profile.primary_condition || 'General'} •{' '}
                      {profile.settings.step_granularity} granularity
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {activeProfileId === profile.id ? (
                    <span className="flex items-center gap-1 text-primary-600 font-medium">
                      <Check className="w-4 h-4" />
                      Active
                    </span>
                  ) : (
                    <button
                      onClick={() => setActiveProfile(profile.id)}
                      className="btn-secondary py-2"
                    >
                      Use
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteProfile(profile.id)}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    title="Delete profile"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Preset Templates */}
      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Start Templates</h2>
        <p className="text-gray-600 mb-4">
          Start with a preset template optimized for common needs.
        </p>
        <div className="grid md:grid-cols-2 gap-4">
          {presets.map((preset) => (
            <motion.div
              key={preset.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="card hover:border-primary-300 border-2 border-transparent transition-colors"
            >
              <h3 className="font-bold text-gray-900 mb-1">{preset.name}</h3>
              <p className="text-sm text-gray-600 mb-4">{preset.description}</p>
              <button
                onClick={() => handleCreateFromPreset(preset)}
                disabled={isCreating}
                className="btn-primary w-full py-2"
              >
                Use This Template
              </button>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
