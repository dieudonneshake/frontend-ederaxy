import apiClient from './client';

export interface VideoFilters {
  page?: number; limit?: number; search?: string;
  curriculumId?: string; cycleId?: string; levelId?: string;
  subjectId?: string; unitId?: string; lessonId?: string;
  sort?: 'recent' | 'popular' | 'az'; teacherId?: string;
}

export const videosApi = {
  list: (filters: VideoFilters = {}) =>
    apiClient.get('/videos', { params: filters }).then(r => r.data.data),

  getOne: (id: string) =>
    apiClient.get(`/videos/${id}`).then(r => r.data.data),

  myVideos: () =>
    apiClient.get('/videos/my-videos').then(r => r.data.data),

  completeUpload: (dto: any) =>
    apiClient.post('/videos/complete-upload', dto).then(r => r.data.data),

  update: (id: string, dto: any) =>
    apiClient.patch(`/videos/${id}`, dto).then(r => r.data.data),

  remove: (id: string) =>
    apiClient.delete(`/videos/${id}`),

  toggleLike: (id: string) =>
    apiClient.post(`/videos/${id}/like`).then(r => r.data.data),

  updateProgress: (id: string, progressSeconds: number, durationSeconds: number) =>
    apiClient.post(`/videos/${id}/progress`, { progressSeconds, durationSeconds }),
};
