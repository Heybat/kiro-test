import { api } from './apiClient';
import type { AuthToken, LoginCredentials } from '../types';

export const authApi = {
  login: (credentials: LoginCredentials) =>
    api.post<AuthToken>('/auth/login', credentials),
};
