/**
 * Single Task View Component
 * Shows one micro-win at a time (minimalist, non-overwhelming)
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  Clock, 
  Lightbulb,
  AlertCircle,
  Loader2
} from 'lucide-react';
import clsx from 'clsx';
import { taskApi } from '../services/api';
import { useTaskStore } from '../store/taskStore';
import { useSettingsStore } from '../store/settingsStore';
import type { MicroWin } from '../types';

interface SingleTaskViewProps {
  taskId: string;
  microWins: MicroWin[];
}

export default function SingleTaskView({ taskId, microWins }: SingleTaskViewProps) {
  const { 
    currentStepIndex, 
    setCurrentStepIndex, 
    completedSteps,
    markStepComplete,
    nextStep,
    previousStep,
  } = useTaskStore();
  
  const { dopamineBoosters, useIcons } = useSettingsStore();
  const [isCompleting, setIsCompleting] = useState(false);
  
  const currentWin = microWins[currentStepIndex];
  const isCompleted = completedSteps.has(currentWin.step_number);
  const progress = (completedSteps.size / microWins.length) * 100;

  const handleComplete = async () => {
    if (isCompleted || isCompleting) return;
    
    setIsCompleting(true);
    try {
      const result = await taskApi.completeStep(taskId, currentWin.step_number);
      markStepComplete(currentWin.step_number, result.reward);
      
      // Trigger haptic feedback if available
      if ('vibrate' in navigator) {
        navigator.vibrate(100);
      }
      
      // Auto-advance after a short celebration
      if (dopamineBoosters) {
        setTimeout(() => {
          if (currentStepIndex < microWins.length - 1) {
            nextStep();
          }
        }, 1500);
      }
    } catch (error) {
      console.error('Failed to complete step:', error);
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Step {currentStepIndex + 1} of {microWins.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-primary-400 to-success-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
        
        {/* Step indicators */}
        <div className="flex justify-center gap-1 pt-2">
          {microWins.map((win, index) => (
            <button
              key={win.step_number}
              onClick={() => setCurrentStepIndex(index)}
              className={clsx(
                'w-3 h-3 rounded-full transition-all',
                index === currentStepIndex
                  ? 'bg-primary-500 scale-125'
                  : completedSteps.has(win.step_number)
                  ? 'bg-success-500'
                  : 'bg-gray-300 hover:bg-gray-400'
              )}
              title={`Step ${index + 1}: ${win.title}`}
            />
          ))}
        </div>
      </div>

      {/* Current step card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStepIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
          className={clsx(
            'card border-2 transition-colors',
            isCompleted 
              ? 'border-success-400 bg-success-50' 
              : 'border-transparent'
          )}
        >
          {/* Step header */}
          <div className="flex items-start gap-4 mb-6">
            {useIcons && currentWin.icon && (
              <div className="text-4xl flex-shrink-0">{currentWin.icon}</div>
            )}
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                {currentWin.title}
              </h2>
              {currentWin.estimated_minutes > 0 && (
                <div className="flex items-center gap-1 text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>~{currentWin.estimated_minutes} min</span>
                </div>
              )}
            </div>
            {isCompleted && (
              <div className="w-10 h-10 bg-success-500 rounded-full flex items-center justify-center">
                <Check className="w-6 h-6 text-white" />
              </div>
            )}
          </div>

          {/* Description */}
          <p className="text-lg text-gray-700 leading-relaxed mb-6">
            {currentWin.description}
          </p>

          {/* Tips */}
          {currentWin.tips && currentWin.tips.length > 0 && (
            <div className="bg-warm-50 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-2 text-warm-700 font-medium mb-2">
                <Lightbulb className="w-5 h-5" />
                <span>Tips</span>
              </div>
              <ul className="space-y-1">
                {currentWin.tips.map((tip, index) => (
                  <li key={index} className="text-warm-800 flex items-start gap-2">
                    <span className="text-warm-500">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Sensory notes */}
          {currentWin.sensory_notes && (
            <div className="bg-calm-50 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-2 text-calm-700 font-medium mb-2">
                <AlertCircle className="w-5 h-5" />
                <span>Sensory Note</span>
              </div>
              <p className="text-calm-800">{currentWin.sensory_notes}</p>
            </div>
          )}

          {/* Complete button */}
          {!isCompleted && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleComplete}
              disabled={isCompleting}
              className="btn-success w-full text-lg py-4 flex items-center justify-center gap-2"
            >
              {isCompleting ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <Check className="w-6 h-6" />
                  I did it! ✨
                </>
              )}
            </motion.button>
          )}

          {isCompleted && dopamineBoosters && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-center py-4"
            >
              <p className="text-2xl mb-2">🎉</p>
              <p className="text-success-600 font-bold text-xl">Micro-Win Complete!</p>
              <p className="text-gray-600">You're doing amazing!</p>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation buttons */}
      <div className="flex justify-between gap-4">
        <button
          onClick={previousStep}
          disabled={currentStepIndex === 0}
          className={clsx(
            'btn-secondary flex items-center gap-2',
            currentStepIndex === 0 && 'opacity-50 cursor-not-allowed'
          )}
        >
          <ChevronLeft className="w-5 h-5" />
          Previous
        </button>
        
        <button
          onClick={nextStep}
          disabled={currentStepIndex === microWins.length - 1}
          className={clsx(
            'btn-secondary flex items-center gap-2',
            currentStepIndex === microWins.length - 1 && 'opacity-50 cursor-not-allowed'
          )}
        >
          Next
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
