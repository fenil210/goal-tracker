import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { goalsAPI, progressAPI } from '@/utils/api';
import { Goal, GoalAnalytics } from '@/types';
import toast from 'react-hot-toast';

export default function Analytics() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [selectedGoal, setSelectedGoal] = useState<number | null>(null);
  const [analytics, setAnalytics] = useState<GoalAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGoals();
  }, []);

  useEffect(() => {
    if (selectedGoal) {
      loadAnalytics(selectedGoal);
    }
  }, [selectedGoal]);

  const loadGoals = async () => {
    try {
      const data = await goalsAPI.getGoals('active');
      setGoals(data);
      if (data.length > 0) {
        setSelectedGoal(data[0].id);
      }
    } catch (error) {
      toast.error('Failed to load goals');
    } finally {
      setLoading(false);
    }
  };

  const loadAnalytics = async (goalId: number) => {
    try {
      const data = await progressAPI.getAnalytics(goalId);
      setAnalytics(data);
    } catch (error) {
      toast.error('Failed to load analytics');
    }
  };

  const selectedGoalData = goals.find((g) => g.id === selectedGoal);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  if (goals.length === 0) {
    return (
      <Layout>
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No active goals</h3>
          <p className="mt-1 text-sm text-gray-500">Create some goals to see analytics!</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Goal Analytics</h1>

          {/* Goal Selector */}
          <select
            value={selectedGoal || ''}
            onChange={(e) => setSelectedGoal(Number(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            {goals.map((goal) => (
              <option key={goal.id} value={goal.id}>
                {goal.title}
              </option>
            ))}
          </select>
        </div>

        {selectedGoalData && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <p className="text-sm font-medium text-gray-600">Current Streak</p>
                <p className="text-3xl font-bold text-primary-600 mt-2">
                  {analytics?.current_streak || selectedGoalData.current_streak}
                </p>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <p className="text-sm font-medium text-gray-600">Longest Streak</p>
                <p className="text-3xl font-bold text-green-600 mt-2">
                  {analytics?.longest_streak || selectedGoalData.longest_streak}
                </p>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <p className="text-sm font-medium text-gray-600">Completion Rate</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {analytics?.completion_rate || selectedGoalData.completion_rate}%
                </p>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <p className="text-sm font-medium text-gray-600">Total Entries</p>
                <p className="text-3xl font-bold text-purple-600 mt-2">
                  {analytics?.total_entries || 0}
                </p>
              </div>
            </div>

            {/* AI Analysis */}
            {analytics?.ai_analysis && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Patterns Identified</h2>
                  <ul className="space-y-2">
                    {analytics.ai_analysis.patterns.map((pattern, idx) => (
                      <li key={idx} className="flex items-start">
                        <svg
                          className="w-5 h-5 text-blue-500 mr-2 mt-0.5"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="text-sm text-gray-700">{pattern}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Strengths</h2>
                  <ul className="space-y-2">
                    {analytics.ai_analysis.strengths.map((strength, idx) => (
                      <li key={idx} className="flex items-start">
                        <svg
                          className="w-5 h-5 text-green-500 mr-2 mt-0.5"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="text-sm text-gray-700">{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Areas for Improvement</h2>
                  <ul className="space-y-2">
                    {analytics.ai_analysis.areas_for_improvement.map((area, idx) => (
                      <li key={idx} className="flex items-start">
                        <svg
                          className="w-5 h-5 text-yellow-500 mr-2 mt-0.5"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="text-sm text-gray-700">{area}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">AI Recommendation</h2>
                  <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                    <p className="text-sm text-gray-700">{analytics.ai_analysis.recommendation}</p>
                  </div>
                  <div className="mt-4">
                    <span
                      className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${
                        analytics.ai_analysis.trend === 'improving'
                          ? 'bg-green-100 text-green-800'
                          : analytics.ai_analysis.trend === 'declining'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      Trend: {analytics.ai_analysis.trend}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Goal Details */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Goal Details</h2>
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-gray-600">Description:</span>
                  <p className="text-sm text-gray-900 mt-1">{selectedGoalData.description}</p>
                </div>
                {selectedGoalData.frequency && (
                  <div>
                    <span className="text-sm font-medium text-gray-600">Frequency:</span>
                    <p className="text-sm text-gray-900 mt-1">{selectedGoalData.frequency}</p>
                  </div>
                )}
                {selectedGoalData.motivational_content && (
                  <div>
                    <span className="text-sm font-medium text-gray-600">Motivation:</span>
                    <p className="text-sm text-gray-900 mt-1 italic">"{selectedGoalData.motivational_content}"</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
