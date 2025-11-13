import { Goal, GoalStatus } from '@/types';
import { goalsAPI } from '@/utils/api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/router';

interface GoalCardProps {
  goal: Goal;
  onUpdate: () => void;
}

const categoryColors: { [key: string]: string } = {
  fitness: 'bg-green-100 text-green-800',
  career: 'bg-blue-100 text-blue-800',
  learning: 'bg-purple-100 text-purple-800',
  health: 'bg-red-100 text-red-800',
  finance: 'bg-yellow-100 text-yellow-800',
  relationships: 'bg-pink-100 text-pink-800',
  personal: 'bg-indigo-100 text-indigo-800',
  other: 'bg-gray-100 text-gray-800',
};

export default function GoalCard({ goal, onUpdate }: GoalCardProps) {
  const router = useRouter();

  const handleStatusChange = async (status: GoalStatus) => {
    try {
      await goalsAPI.updateGoal(goal.id, { status });
      toast.success(`Goal ${status}`);
      onUpdate();
    } catch (error) {
      toast.error('Failed to update goal');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this goal?')) return;

    try {
      await goalsAPI.deleteGoal(goal.id);
      toast.success('Goal deleted');
      onUpdate();
    } catch (error) {
      toast.error('Failed to delete goal');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 card-hover cursor-pointer">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1" onClick={() => router.push(`/goals/${goal.id}`)}>
          <div className="flex items-center space-x-2 mb-2">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${categoryColors[goal.category]}`}>
              {goal.category}
            </span>
            <span className="text-xs text-gray-500">
              Priority: {goal.priority}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{goal.title}</h3>
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{goal.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-primary-600">{goal.current_streak}</div>
          <div className="text-xs text-gray-500">Current Streak</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{goal.longest_streak}</div>
          <div className="text-xs text-gray-500">Best Streak</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{goal.completion_rate}%</div>
          <div className="text-xs text-gray-500">Completion</div>
        </div>
      </div>

      {goal.frequency && (
        <div className="mb-4 text-sm text-gray-600">
          <span className="font-medium">Frequency:</span> {goal.frequency}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-4">
        {goal.milestones.slice(0, 3).map((milestone) => (
          <span
            key={milestone.id}
            className={`px-2 py-1 text-xs rounded ${
              milestone.is_completed ? 'bg-green-100 text-green-800 line-through' : 'bg-gray-100 text-gray-700'
            }`}
          >
            {milestone.title}
          </span>
        ))}
        {goal.milestones.length > 3 && (
          <span className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
            +{goal.milestones.length - 3} more
          </span>
        )}
      </div>

      <div className="flex gap-2">
        {goal.status === GoalStatus.ACTIVE && (
          <>
            <button
              onClick={() => handleStatusChange(GoalStatus.COMPLETED)}
              className="flex-1 px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition"
            >
              Complete
            </button>
            <button
              onClick={() => handleStatusChange(GoalStatus.PAUSED)}
              className="flex-1 px-3 py-1 text-sm bg-yellow-600 text-white rounded hover:bg-yellow-700 transition"
            >
              Pause
            </button>
          </>
        )}
        {goal.status === GoalStatus.PAUSED && (
          <button
            onClick={() => handleStatusChange(GoalStatus.ACTIVE)}
            className="flex-1 px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            Resume
          </button>
        )}
        <button
          onClick={handleDelete}
          className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
