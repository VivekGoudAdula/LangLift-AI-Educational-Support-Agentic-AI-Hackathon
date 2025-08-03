import axios from 'axios';
import { getAuthToken } from './auth';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface DashboardStats {
  concepts_learned: number;
  words_translated: number;
  code_explained: number;
  learning_streak_days: number;
  concepts_week_change: number;
  words_week_change: number;
  code_week_change: number;
  streak_week_change: number;
  weekly_progress: Array<{
    date: string;
    concepts: number;
    translations: number;
  }>;
  recent_activities: Array<{
    id: number;
    type: string;
    title: string;
    time: string;
    icon: string;
    color: string;
  }>;
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const token = getAuthToken();
  const response = await axios.get(`${API_URL}/api/dashboard/stats`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  return response.data;
}
