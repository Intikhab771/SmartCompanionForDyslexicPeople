/**
 * Settings Page
 * Accessibility and preference settings
 */

import { motion } from 'framer-motion';
import { 
  Eye, 
  Clock, 
  Sparkles,
  RotateCcw 
} from 'lucide-react';
import { useSettingsStore } from '../store/settingsStore';
import FontToggle from '../components/FontToggle';
import type { StepGranularity } from '../types';

export default function SettingsPage() {
  const {
    highContrast,
    setHighContrast,
    reduceMotion,
    setReduceMotion,
    stepGranularity,
    setStepGranularity,
    maxStepDuration,
    setMaxStepDuration,
    dopamineBoosters,
    setDopamineBoosters,
    celebrationIntensity,
    setCelebrationIntensity,
    resetToDefaults,
  } = useSettingsStore();

  const granularityOptions: { value: StepGranularity; label: string; desc: string }[] = [
    { value: 'coarse', label: 'Coarse', desc: '3-5 steps' },
    { value: 'moderate', label: 'Moderate', desc: '5-8 steps' },
    { value: 'fine', label: 'Fine', desc: '8-12 steps' },
    { value: 'very_fine', label: 'Very Fine', desc: '12+ steps' },
  ];

  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Settings</h1>
        <p className="text-gray-600">
          Customize your experience for maximum comfort and productivity.
        </p>
      </div>

      {/* Visual Accessibility */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-calm-100 rounded-xl flex items-center justify-center">
            <Eye className="w-5 h-5 text-calm-600" />
          </div>
          <h2 className="text-lg font-bold text-gray-900">Visual Accessibility</h2>
        </div>

        <div className="space-y-6">
          {/* Font Toggle */}
          <FontToggle />

          {/* High Contrast */}
          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-900">High Contrast Mode</label>
              <p className="text-sm text-gray-500">Increase contrast for better visibility</p>
            </div>
            <button
              onClick={() => setHighContrast(!highContrast)}
              className={`w-14 h-8 rounded-full transition-colors ${
                highContrast ? 'bg-primary-500' : 'bg-gray-300'
              }`}
            >
              <div
                className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
                  highContrast ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Reduce Motion */}
          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-900">Reduce Motion</label>
              <p className="text-sm text-gray-500">Minimize animations and transitions</p>
            </div>
            <button
              onClick={() => setReduceMotion(!reduceMotion)}
              className={`w-14 h-8 rounded-full transition-colors ${
                reduceMotion ? 'bg-primary-500' : 'bg-gray-300'
              }`}
            >
              <div
                className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
                  reduceMotion ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </motion.section>

      {/* Task Decomposition */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <Clock className="w-5 h-5 text-primary-600" />
          </div>
          <h2 className="text-lg font-bold text-gray-900">Task Decomposition</h2>
        </div>

        <div className="space-y-6">
          {/* Step Granularity */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Step Granularity
            </label>
            <p className="text-sm text-gray-500 mb-3">
              How detailed should each step be?
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {granularityOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setStepGranularity(option.value)}
                  className={`p-3 rounded-xl border-2 text-center transition-all ${
                    stepGranularity === option.value
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="block font-medium text-gray-900">{option.label}</span>
                  <span className="text-xs text-gray-500">{option.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Max Step Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Maximum Step Duration: {maxStepDuration} minutes
            </label>
            <input
              type="range"
              min="5"
              max="30"
              step="5"
              value={maxStepDuration}
              onChange={(e) => setMaxStepDuration(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>5 min</span>
              <span>30 min</span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Gamification */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-warm-100 rounded-xl flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-warm-600" />
          </div>
          <h2 className="text-lg font-bold text-gray-900">Motivation & Rewards</h2>
        </div>

        <div className="space-y-6">
          {/* Dopamine Boosters */}
          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-900">Dopamine Boosters</label>
              <p className="text-sm text-gray-500">Celebrations on task completion</p>
            </div>
            <button
              onClick={() => setDopamineBoosters(!dopamineBoosters)}
              className={`w-14 h-8 rounded-full transition-colors ${
                dopamineBoosters ? 'bg-primary-500' : 'bg-gray-300'
              }`}
            >
              <div
                className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
                  dopamineBoosters ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Celebration Intensity */}
          {dopamineBoosters && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Celebration Intensity
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['low', 'medium', 'high'] as const).map((intensity) => (
                  <button
                    key={intensity}
                    onClick={() => setCelebrationIntensity(intensity)}
                    className={`p-3 rounded-xl border-2 text-center capitalize transition-all ${
                      celebrationIntensity === intensity
                        ? 'border-warm-500 bg-warm-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {intensity}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.section>

      {/* Reset */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="pt-4"
      >
        <button
          onClick={() => {
            if (confirm('Reset all settings to defaults?')) {
              resetToDefaults();
            }
          }}
          className="btn-secondary flex items-center gap-2 mx-auto"
        >
          <RotateCcw className="w-4 h-4" />
          Reset to Defaults
        </button>
      </motion.div>
    </div>
  );
}
