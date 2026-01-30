/**
 * Task Page
 * Single-task view for completing micro-wins one at a time
 */

import { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import { taskApi } from '../services/api';
import { useTaskStore } from '../store/taskStore';
import SingleTaskView from '../components/SingleTaskView';
import CelebrationOverlay from '../components/CelebrationOverlay';

export default function TaskPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const { 
    currentTask, 
    setCurrentTask, 
    isLoading, 
    setLoading, 
    error, 
    setError,
    completedSteps 
  } = useTaskStore();

  useEffect(() => {
    const loadTask = async () => {
      if (!taskId) {
        navigate('/');
        return;
      }

      // Skip loading if we already have this task
      if (currentTask?.task_id === taskId) {
        return;
      }

      setLoading(true);
      try {
        const task = await taskApi.getTask(taskId);
        setCurrentTask(task);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to load task');
      } finally {
        setLoading(false);
      }
    };

    loadTask();
  }, [taskId, currentTask?.task_id, setCurrentTask, setLoading, setError, navigate]);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-4" />
        <p className="text-gray-600">Loading your task...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="card text-center py-12">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Oops!</h2>
        <p className="text-gray-600 mb-6">{error}</p>
        <Link to="/" className="btn-primary inline-flex items-center gap-2">
          <ArrowLeft className="w-5 h-5" />
          Go Back Home
        </Link>
      </div>
    );
  }

  // No task state
  if (!currentTask) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-600 mb-6">No task found. Let's create one!</p>
        <Link to="/" className="btn-primary inline-flex items-center gap-2">
          <ArrowLeft className="w-5 h-5" />
          Create New Task
        </Link>
      </div>
    );
  }

  const allCompleted = completedSteps.size >= currentTask.micro_wins.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between gap-4"
      >
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            {currentTask.original_task}
          </h1>
          <div className="flex items-center gap-4 mt-2 text-gray-500">
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              ~{currentTask.estimated_total_time} min total
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              {completedSteps.size}/{currentTask.total_steps} complete
            </span>
          </div>
        </div>
      </motion.div>

      {/* Completion celebration */}
      {allCompleted ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card bg-gradient-to-br from-success-50 to-success-100 border-2 border-success-300 text-center py-12"
        >
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-3xl font-bold text-success-800 mb-2">
            Congratulations!
          </h2>
          <p className="text-success-700 text-lg mb-6">
            You've completed all micro-wins for this task!
          </p>
          <Link
            to="/"
            className="btn-success inline-flex items-center gap-2 text-lg"
          >
            Start Another Task
          </Link>
        </motion.div>
      ) : (
        /* Single Task View */
        <SingleTaskView
          taskId={currentTask.task_id}
          microWins={currentTask.micro_wins}
        />
      )}

      {/* Celebration overlay for individual steps */}
      <CelebrationOverlay />
    </div>
  );
}
