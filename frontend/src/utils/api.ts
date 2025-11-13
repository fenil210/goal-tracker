import axios from 'axios';
import type { User, Goal, ProgressEntry, ChatMessage, GoalAnalytics } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: async (data: { email: string; username: string; password: string; full_name?: string }) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
    }
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
  },
};

// Goals APIs
export const goalsAPI = {
  createGoal: async (naturalLanguageInput: string): Promise<Goal> => {
    const response = await api.post('/goals', { natural_language_input: naturalLanguageInput });
    return response.data;
  },

  getGoals: async (status?: string, category?: string): Promise<Goal[]> => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (category) params.append('category', category);
    const response = await api.get(`/goals?${params.toString()}`);
    return response.data;
  },

  getGoal: async (goalId: number): Promise<Goal> => {
    const response = await api.get(`/goals/${goalId}`);
    return response.data;
  },

  updateGoal: async (goalId: number, data: Partial<Goal>): Promise<Goal> => {
    const response = await api.patch(`/goals/${goalId}`, data);
    return response.data;
  },

  deleteGoal: async (goalId: number): Promise<void> => {
    await api.delete(`/goals/${goalId}`);
  },

  updateMilestone: async (milestoneId: number, data: any) => {
    const response = await api.patch(`/goals/milestones/${milestoneId}`, data);
    return response.data;
  },
};

// Progress APIs
export const progressAPI = {
  createEntry: async (formData: FormData): Promise<ProgressEntry> => {
    const response = await api.post('/progress', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getEntries: async (goalId: number, limit = 50): Promise<ProgressEntry[]> => {
    const response = await api.get(`/progress/goal/${goalId}?limit=${limit}`);
    return response.data;
  },

  getAnalytics: async (goalId: number): Promise<GoalAnalytics> => {
    const response = await api.get(`/progress/analytics/goal/${goalId}`);
    return response.data;
  },
};

// Chat APIs
export const chatAPI = {
  sendMessage: async (content: string, goalId?: number): Promise<ChatMessage> => {
    const response = await api.post('/chat', { content, goal_id: goalId });
    return response.data;
  },

  getHistory: async (goalId?: number, limit = 50): Promise<ChatMessage[]> => {
    const params = new URLSearchParams();
    if (goalId) params.append('goal_id', goalId.toString());
    params.append('limit', limit.toString());
    const response = await api.get(`/chat?${params.toString()}`);
    return response.data;
  },

  clearHistory: async (goalId?: number): Promise<void> => {
    const params = new URLSearchParams();
    if (goalId) params.append('goal_id', goalId.toString());
    await api.delete(`/chat?${params.toString()}`);
  },
};

export default api;
