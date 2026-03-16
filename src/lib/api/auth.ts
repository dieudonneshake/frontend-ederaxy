import apiClient from './client';

export interface AuthUser {
  id: string; name: string; email: string;
  role: 'STUDENT' | 'TEACHER' | 'ADMIN';
  status: string; profilePhoto?: string;
}

export interface AuthResponse { user: AuthUser; accessToken: string; }

export const authApi = {
  register: (data: { name: string; email: string; password: string; role?: string }) =>
    apiClient.post<{ data: AuthResponse }>('/auth/register', data).then(r => r.data.data),

  login: (data: { email: string; password: string }) =>
    apiClient.post<{ data: AuthResponse }>('/auth/login', data).then(r => r.data.data),

  logout: () => apiClient.post('/auth/logout'),

  refresh: () => apiClient.post<{ data: { accessToken: string } }>('/auth/refresh').then(r => r.data.data),

  me: () => apiClient.get<{ data: AuthUser }>('/auth/me').then(r => r.data.data),
};
