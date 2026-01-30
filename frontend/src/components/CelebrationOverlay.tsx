/**
 * Celebration Overlay Component
 * Shows dopamine-boosting celebration on task completion
 */

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Flame, X } from 'lucide-react';
import { useTaskStore } from '../store/taskStore';
import { useSettingsStore } from '../store/settingsStore';

export default function CelebrationOverlay() {
  const { showCelebration, lastReward, dismissCelebration } = useTaskStore();
  const { celebrationIntensity, reduceMotion } = useSettingsStore();

  // Auto-dismiss after a delay
  useEffect(() => {
    if (showCelebration) {
      const timer = setTimeout(() => {
        dismissCelebration();
      }, celebrationIntensity === 'high' ? 4000 : celebrationIntensity === 'low' ? 1500 : 2500);
      
      return () => clearTimeout(timer);
    }
  }, [showCelebration, celebrationIntensity, dismissCelebration]);

  if (reduceMotion) {
    // Simple toast for reduced motion preference
    return (
      <AnimatePresence>
        {showCelebration && lastReward && (
          <div className="fixed bottom-24 md:bottom-8 left-4 right-4 md:left-auto md:right-8 md:w-80 bg-success-500 text-white rounded-xl p-4 shadow-lg z-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                <span className="font-medium">+{lastReward.points_earned} points!</span>
              </div>
              <button onClick={dismissCelebration} className="p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {showCelebration && lastReward && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          onClick={dismissCelebration}
        >
          {/* Background overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-success-500 pointer-events-auto"
          />

          {/* Confetti effect */}
          {celebrationIntensity !== 'low' && (
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(celebrationIntensity === 'high' ? 30 : 15)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{
                    x: Math.random() * window.innerWidth,
                    y: -20,
                    rotate: 0,
                    scale: Math.random() * 0.5 + 0.5,
                  }}
                  animate={{
                    y: window.innerHeight + 20,
                    rotate: Math.random() * 720 - 360,
                  }}
                  transition={{
                    duration: Math.random() * 2 + 1,
                    delay: Math.random() * 0.5,
                    ease: 'easeIn',
                  }}
                  className="absolute text-2xl"
                >
                  {['⭐', '🌟', '✨', '🎉', '💫'][Math.floor(Math.random() * 5)]}
                </motion.div>
              ))}
            </div>
          )}

          {/* Main celebration card */}
          <motion.div
            initial={{ scale: 0.5, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.5, y: 50 }}
            transition={{ type: 'spring', bounce: 0.5 }}
            className="relative bg-white rounded-3xl p-8 shadow-2xl text-center max-w-sm mx-4 pointer-events-auto"
          >
            {/* Close button */}
            <button
              onClick={dismissCelebration}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Trophy icon */}
            <motion.div
              animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="inline-block mb-4"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-warm-300 to-warm-500 rounded-full flex items-center justify-center mx-auto">
                <Trophy className="w-10 h-10 text-white" />
              </div>
            </motion.div>

            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Micro-Win! 🎯
            </h3>

            {/* Points */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring' }}
              className="flex items-center justify-center gap-2 text-warm-600 font-bold text-xl mb-4"
            >
              <Star className="w-6 h-6 fill-warm-400" />
              +{lastReward.points_earned + lastReward.streak_bonus} points
            </motion.div>

            {/* Streak bonus */}
            {lastReward.streak_bonus > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex items-center justify-center gap-2 text-orange-600 mb-4"
              >
                <Flame className="w-5 h-5" />
                <span className="font-medium">Streak bonus: +{lastReward.streak_bonus}!</span>
              </motion.div>
            )}

            {/* Badges */}
            {lastReward.badges.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="space-y-2"
              >
                <p className="text-gray-600 font-medium">New Badge Earned!</p>
                <div className="flex justify-center gap-2">
                  {lastReward.badges.map((badge) => (
                    <div
                      key={badge.id}
                      className="bg-gradient-to-br from-calm-100 to-calm-200 rounded-xl px-4 py-2"
                    >
                      <span className="text-2xl mr-2">{badge.icon}</span>
                      <span className="font-medium text-calm-700">{badge.name}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Encouragement */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-gray-500 mt-4"
            >
              You're making amazing progress! 💪
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
