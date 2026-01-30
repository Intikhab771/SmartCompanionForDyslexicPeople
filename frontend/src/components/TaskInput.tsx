/**
 * Task Input Component
 * Input form for entering tasks to decompose
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Loader2, Mic, MicOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { taskApi } from '../services/api';
import { useTaskStore } from '../store/taskStore';
import { useSettingsStore } from '../store/settingsStore';

export default function TaskInput() {
  const [taskDescription, setTaskDescription] = useState('');
  const [context, setContext] = useState('');
  const [showContext, setShowContext] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  const { setCurrentTask, setLoading, isLoading, setError, addToHistory } = useTaskStore();
  const { userId, activeProfileId } = useSettingsStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!taskDescription.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await taskApi.decompose({
        task_description: taskDescription.trim(),
        user_id: userId,
        profile_id: activeProfileId || undefined,
        context: context.trim() || undefined,
      });
      
      setCurrentTask(result);
      addToHistory(result);
      navigate(`/task/${result.task_id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to decompose task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Voice input is not supported in your browser.');
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = false;
    
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setTaskDescription(prev => prev + ' ' + transcript);
    };

    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  const exampleTasks = [
    "Clean my room",
    "Start exercising regularly",
    "Organize my desk",
    "Cook dinner",
    "Do my homework",
    "Prepare for a meeting",
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="task" className="block text-lg font-medium text-gray-700 mb-2">
            What do you want to accomplish?
          </label>
          <div className="relative">
            <textarea
              id="task"
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              placeholder="Enter a task that feels overwhelming... We'll break it down into tiny, achievable steps!"
              className="input min-h-[120px] pr-12 resize-none"
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={toggleVoiceInput}
              className="absolute right-3 top-3 p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
              title="Voice input"
            >
              {isListening ? (
                <MicOff className="w-5 h-5 text-red-500" />
              ) : (
                <Mic className="w-5 h-5 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        {/* Context toggle */}
        <button
          type="button"
          onClick={() => setShowContext(!showContext)}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          {showContext ? '− Hide context options' : '+ Add context about your needs'}
        </button>

        {showContext && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
          >
            <label htmlFor="context" className="block text-sm font-medium text-gray-600 mb-2">
              Any specific challenges or preferences?
            </label>
            <textarea
              id="context"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="e.g., I have ADHD and get distracted easily, I need very small steps..."
              className="input min-h-[80px] resize-none text-base"
              disabled={isLoading}
            />
          </motion.div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={isLoading || !taskDescription.trim()}
          className="btn-primary w-full flex items-center justify-center gap-2 text-lg py-4"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Breaking it down...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Break it down into Micro-Wins!
            </>
          )}
        </button>
      </form>

      {/* Example tasks */}
      <div className="mt-6 pt-6 border-t border-gray-100">
        <p className="text-sm text-gray-500 mb-3">Try an example:</p>
        <div className="flex flex-wrap gap-2">
          {exampleTasks.map((task) => (
            <button
              key={task}
              type="button"
              onClick={() => setTaskDescription(task)}
              className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors"
            >
              {task}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
