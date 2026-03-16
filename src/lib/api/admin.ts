import apiClient from './client';
export const adminApi = {
  dashboard: () => apiClient.get('/admin/dashboard').then(r => r.data.data),
  listUsers: (q?: any) => apiClient.get('/admin/users', { params: q }).then(r => r.data.data),
  updateUserStatus: (id: string, status: string) => apiClient.patch(`/admin/users/${id}/status`, { status }).then(r => r.data.data),
  deleteUser: (id: string) => apiClient.delete(`/admin/users/${id}`),
  listVideos: (q?: any) => apiClient.get('/admin/videos', { params: q }).then(r => r.data.data),
  setVideoStatus: (id: string, status: string) => apiClient.patch(`/admin/videos/${id}/status`, { status }).then(r => r.data.data),
  deleteVideo: (id: string) => apiClient.delete(`/admin/videos/${id}`),
};
