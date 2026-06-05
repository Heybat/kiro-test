import { api } from './apiClient';
import type { DashboardStats } from '../types';

export const dashboardApi = {
  getStats: () => api.get<DashboardStats>('/admin/dashboard/stats'),
};
