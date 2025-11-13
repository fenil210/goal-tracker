import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import { goalsAPI, progressAPI } from '@/utils/api';
import { Goal, ProgressEntry } from '@/types';
import toast from 'react-hot-toast';

export default function GoalDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [goal, setGoal] = useState<Goal | null>(null);
  const [progress, setProgress] = useState<ProgressEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      loadGoal();
      loadProgress();
    }
  }, [id]);

  const loadGoal = async () => {
    try {
      const data = await goalsAPI.getGoal(Number(id));
      setGoal(data);
    } catch (error) {
      toast.error('Failed to load goal');
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const loadProgress = async () => {
    try {
      const data = await progressAPI.getEntries(Number(id));
      setProgress(data);
    } catch (error) {
      console.error('Failed to load progress');
    }
  };

  const handleProgressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('goal_id', id as string);
      formData.append('note', note);

      await progressAPI.createEntry(formData);
      toast.success('Progress recorded!');
      setNote('');
      loadProgress();
      loadGoal();
    } catch (error) {
      toast.error('Failed to record progress');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMilestone = async (milestoneId: number, isCompleted: boolean) => {
    try {
      await goalsAPI.updateMilestone(milestoneId, { is_completed: !isCompleted });
      toast.success(isCompleted ? 'Milestone reopened' : 'Milestone completed!');
      loadGoal();
    } catch (error) {
      toast.error('Failed to update milestone');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  if (!goal) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p>Goal not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Goal Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{goal.title}</h1>
              <p className="text-gray-600">{goal.description}</p>
            </div>
            <button
              onClick={() => router.push('/dashboard')}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="text-center p-4 bg-primary-50 rounded-lg">
              <div className="text-3xl font-bold text-primary-600">{goal.current_streak}</div>
              <div className="text-sm text-gray-600 mt-1">Current Streak</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-3xl font-bold text-green-600">{goal.longest_streak}</div>
              <div className="text-sm text-gray-600 mt-1">Best Streak</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-3xl font-bold text-blue-600">{goal.completion_rate}%</div>
              <div className="text-sm text-gray-600 mt-1">Completion</div>
            </div>
          </div>

          {goal.motivational_content && (
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-gray-700 italic">"{goal.motivational_content}"</p>
            </div>
          )}
        </div>

        {/* Milestones */}
        {goal.milestones.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Milestones</h2>
            <div className="space-y-3">
              {goal.milestones.map((milestone) => (
                <div
                  key={milestone.id}
                  className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    checked={milestone.is_completed}
                    onChange={() => toggleMilestone(milestone.id, milestone.is_completed)}
                    className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500 mr-3"
                  />
                  <div className="flex-1">
                    <p className={`font-medium ${milestone.is_completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                      {milestone.title}
                    </p>
                    {milestone.description && (
                      <p className="text-sm text-gray-600 mt-1">{milestone.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add Progress */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Record Progress</h2>
          <form onSubmit={handleProgressSubmit}>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="How did it go? Share your progress..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              rows={3}
            />
            <button
              type="submit"
              disabled={submitting || !note.trim()}
              className="mt-3 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Recording...' : 'Record Progress'}
            </button>
          </form>
        </div>

        {/* Progress History */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Progress History</h2>
          {progress.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No progress entries yet</p>
          ) : (
            <div className="space-y-4">
              {progress.map((entry) => (
                <div key={entry.id} className="border border-gray-200 rounded-lg p-4">
                  <p className="text-gray-900 mb-2">{entry.note}</p>
                  {entry.ai_feedback && (
                    <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded">
                      <p className="text-sm text-blue-900">
                        <strong>AI Coach:</strong> {entry.ai_feedback}
                      </p>
                    </div>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(entry.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
