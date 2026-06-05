import { api } from './apiClient';
import type { Registration, RegistrationConfirmation, PaginatedResponse } from '../types';

interface RegistrationFilters {
  page?: number;
  pageSize?: number;
  eventId?: number;
  search?: string;
}

function buildQuery(filters: RegistrationFilters): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val !== undefined && val !== '') params.set(key, String(val));
  });
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export interface CreateRegistrationPayload {
  event_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company?: string;
  notes?: string;
}

export const registrationsApi = {
  create: (data: CreateRegistrationPayload) =>
    api.post<RegistrationConfirmation>('/registrations', data),

  // Admin
  list: (filters: RegistrationFilters = {}) =>
    api.get<PaginatedResponse<Registration>>(`/registrations/admin/registrations${buildQuery(filters)}`),

  getById: (id: number) =>
    api.get<Registration>(`/registrations/admin/registrations/${id}`),

  cancel: (id: number) =>
    api.delete<void>(`/registrations/admin/registrations/${id}`),

  resendEmail: (id: number) =>
    api.post<void>(`/registrations/admin/registrations/${id}/resend-email`),
};
