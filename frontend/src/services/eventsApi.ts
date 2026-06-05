import { api } from './apiClient';
import type { Event, PaginatedResponse } from '../types';

interface EventFilters {
  page?: number;
  pageSize?: number;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: string;
}

function buildQuery(filters: EventFilters): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val !== undefined && val !== '') params.set(key, String(val));
  });
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const eventsApi = {
  listPublic: (filters: EventFilters = {}) =>
    api.get<PaginatedResponse<Event>>(`/events${buildQuery(filters)}`),

  getById: (id: number) =>
    api.get<Event>(`/events/${id}`),

  // Admin
  listAdmin: (filters: EventFilters = {}) =>
    api.get<PaginatedResponse<Event>>(`/events/admin/events${buildQuery(filters)}`),

  create: (data: Partial<Event>) =>
    api.post<Event>('/events/admin/events', data),

  update: (id: number, data: Partial<Event>) =>
    api.put<Event>(`/events/admin/events/${id}`, data),

  delete: (id: number) =>
    api.delete<void>(`/events/admin/events/${id}`),
};
