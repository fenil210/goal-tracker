import { useState } from 'react';
import { goalsAPI } from '@/utils/api';
import toast from 'react-hot-toast';

interface GoalInputProps {
  onGoalCreated: () => void;
}

export default function GoalInput({ onGoalCreated }: GoalInputProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    try {
      await goalsAPI.createGoal(input);
      toast.success('Goal created with AI insights!');
      setInput('');
      onGoalCreated();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to create goal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Create a New Goal</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="goal-input" className="block text-sm font-medium text-gray-700 mb-2">
            Describe your goal in natural language
          </label>
          <textarea
            id="goal-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
            placeholder="E.g., 'Run every morning at 7 AM for 30 minutes' or 'Read 2 books per month'"
            disabled={loading}
          />
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Our AI will analyze your goal and create a personalized plan
          </p>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {loading ? 'Creating...' : 'Create Goal'}
          </button>
        </div>
      </form>
    </div>
  );
}
