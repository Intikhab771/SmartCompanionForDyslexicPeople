/**
 * Home Page
 * Main entry point for task decomposition
 */

import { motion } from 'framer-motion';
import { useTaskStore } from '../store/taskStore';
import TaskInput from '../components/TaskInput';
import CelebrationOverlay from '../components/CelebrationOverlay';
import { Sparkles, Brain, Clock, Shield } from 'lucide-react';

export default function HomePage() {
  const { error, recentTasks } = useTaskStore();

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          Turn Overwhelm into <span className="text-primary-500">Micro-Wins</span>
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Your AI companion for breaking down big tasks into small, achievable steps.
          Designed for ADHD, Autism, Dyslexia, and anyone who needs executive function support.
        </p>
      </motion.div>

      {/* Error display */}
      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl"
        >
          {error}
        </motion.div>
      )}

      {/* Task Input */}
      <TaskInput />

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-4 mt-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card text-center"
        >
          <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Brain className="w-6 h-6 text-primary-600" />
          </div>
          <h3 className="font-bold text-gray-900 mb-2">AI-Powered</h3>
          <p className="text-gray-600 text-sm">
            Smart task decomposition that understands your needs and creates personalized steps.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card text-center"
        >
          <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Clock className="w-6 h-6 text-success-600" />
          </div>
          <h3 className="font-bold text-gray-900 mb-2">Instant Results</h3>
          <p className="text-gray-600 text-sm">
            Get your micro-wins in under 5 seconds. No waiting, no overthinking.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card text-center"
        >
          <div className="w-12 h-12 bg-calm-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Shield className="w-6 h-6 text-calm-600" />
          </div>
          <h3 className="font-bold text-gray-900 mb-2">Privacy First</h3>
          <p className="text-gray-600 text-sm">
            Your data is encrypted and stored locally. Personal information is masked before AI processing.
          </p>
        </motion.div>
      </div>

      {/* Recent Tasks */}
      {recentTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Tasks</h2>
          <div className="space-y-2">
            {recentTasks.slice(0, 3).map((task) => (
              <a
                key={task.task_id}
                href={`/task/${task.task_id}`}
                className="block card hover:border-primary-300 border-2 border-transparent transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{task.original_task}</p>
                    <p className="text-sm text-gray-500">
                      {task.total_steps} steps • ~{task.estimated_total_time} min
                    </p>
                  </div>
                  <Sparkles className="w-5 h-5 text-primary-400" />
                </div>
              </a>
            ))}
          </div>
        </motion.div>
      )}

      {/* Celebration overlay */}
      <CelebrationOverlay />
    </div>
  );
}
