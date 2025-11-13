export interface User {
  id: number;
  email: string;
  username: string;
  full_name?: string;
  is_active: boolean;
  is_premium: boolean;
  oauth_provider?: string;
  created_at: string;
}

export enum GoalCategory {
  FITNESS = 'fitness',
  CAREER = 'career',
  LEARNING = 'learning',
  HEALTH = 'health',
  FINANCE = 'finance',
  RELATIONSHIPS = 'relationships',
  PERSONAL = 'personal',
  OTHER = 'other',
}

export enum GoalStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  PAUSED = 'paused',
  ARCHIVED = 'archived',
}

export interface Milestone {
  id: number;
  goal_id: number;
  title: string;
  description?: string;
  order: number;
  is_completed: boolean;
  completed_at?: string;
  target_date?: string;
  created_at: string;
}

export interface Goal {
  id: number;
  user_id: number;
  title: string;
  description?: string;
  category: GoalCategory;
  status: GoalStatus;
  frequency?: string;
  duration?: string;
  success_metrics?: Array<{ metric: string; target: string }>;
  obstacles?: Array<{ obstacle: string; solution: string }>;
  motivational_content?: string;
  priority: number;
  start_date?: string;
  target_date?: string;
  current_streak: number;
  longest_streak: number;
  completion_rate: number;
  ai_generated?: any;
  created_at: string;
  updated_at?: string;
  milestones: Milestone[];
}

export interface ProgressEntry {
  id: number;
  goal_id: number;
  note?: string;
  value?: number;
  attachments?: string[];
  ai_feedback?: string;
  created_at: string;
}

export interface ChatMessage {
  id: number;
  user_id: number;
  goal_id?: number;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface GoalAnalytics {
  goal_id: number;
  current_streak: number;
  longest_streak: number;
  completion_rate: number;
  total_entries: number;
  ai_analysis: {
    patterns: string[];
    strengths: string[];
    areas_for_improvement: string[];
    trend: string;
    recommendation: string;
  };
}
