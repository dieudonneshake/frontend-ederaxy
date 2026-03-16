import apiClient from './client';

// ── Auth ──
export const authApi = {
  register: (data: any) => apiClient.post('/auth/register', data),
  login:    (data: any) => apiClient.post('/auth/login', data),
  logout:   ()          => apiClient.post('/auth/logout'),
  refresh:  ()          => apiClient.post('/auth/refresh'),
  me:       ()          => apiClient.get('/auth/me'),
};

// ── Videos ──
export const videosApi = {
  list:           (params?: any) => apiClient.get('/videos', { params }),
  get:            (id: string)   => apiClient.get(`/videos/${id}`),
  create:         (data: any)    => apiClient.post('/videos', data),
  completeUpload: (id: string, data: any) => apiClient.post(`/videos/${id}/complete-upload`, data),
  processNotes:   (id: string, data: any) => apiClient.post(`/videos/${id}/notes`, data),
  update:         (id: string, data: any) => apiClient.patch(`/videos/${id}`, data),
  delete:         (id: string)   => apiClient.delete(`/videos/${id}`),
  like:           (id: string)   => apiClient.post(`/videos/${id}/like`),
  recommendations:(videoId?: string) => apiClient.get('/videos/recommendations', { params: { videoId } }),
};

// ── Presigned uploads ──
export const uploadApi = {
  presignVideo:     (contentType: string) => apiClient.post('/upload/presign/video',     { folder: 'videos',     contentType }),
  presignThumbnail: (contentType: string) => apiClient.post('/upload/presign/thumbnail', { folder: 'thumbnails', contentType }),
  presignNotes:     (contentType: string) => apiClient.post('/upload/presign/notes',     { folder: 'notes',      contentType }),
  presignAvatar:    (contentType: string) => apiClient.post('/upload/presign/avatar',    { folder: 'avatars',    contentType }),

  /** Upload a file directly to S3 via presigned PUT URL */
  uploadToS3: (url: string, file: File, onProgress?: (pct: number) => void): Promise<void> =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', url);
      xhr.setRequestHeader('Content-Type', file.type);
      if (onProgress) {
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
        };
      }
      xhr.onload  = () => xhr.status === 200 ? resolve() : reject(new Error(`S3 upload failed: ${xhr.status}`));
      xhr.onerror = () => reject(new Error('S3 network error'));
      xhr.send(file);
    }),
};

// ── Curricula ──
export const curriculaApi = {
  list:          ()              => apiClient.get('/curricula'),
  get:           (id: string)    => apiClient.get(`/curricula/${id}`),
  create:        (data: any)     => apiClient.post('/curricula', data),
  update:        (id: string, data: any) => apiClient.patch(`/curricula/${id}`, data),
  delete:        (id: string)    => apiClient.delete(`/curricula/${id}`),
  getCycles:     (id: string)    => apiClient.get(`/curricula/${id}/cycles`),
  createCycle:   (id: string, data: any) => apiClient.post(`/curricula/${id}/cycles`, data),
  updateCycle:   (id: string, data: any) => apiClient.patch(`/curricula/cycles/${id}`, data),
  deleteCycle:   (id: string)    => apiClient.delete(`/curricula/cycles/${id}`),
  getLevels:     (cycleId: string) => apiClient.get(`/curricula/cycles/${cycleId}/levels`),
  createLevel:   (cycleId: string, data: any) => apiClient.post(`/curricula/cycles/${cycleId}/levels`, data),
  updateLevel:   (id: string, data: any) => apiClient.patch(`/curricula/levels/${id}`, data),
  deleteLevel:   (id: string)    => apiClient.delete(`/curricula/levels/${id}`),
  createSubject: (data: any)     => apiClient.post('/curricula/subjects', data),
  updateSubject: (id: string, data: any) => apiClient.patch(`/curricula/subjects/${id}`, data),
  deleteSubject: (id: string)    => apiClient.delete(`/curricula/subjects/${id}`),
  getUnits:      (subjectId: string) => apiClient.get(`/curricula/subjects/${subjectId}/units`),
  createUnit:    (subjectId: string, data: any) => apiClient.post(`/curricula/subjects/${subjectId}/units`, data),
  updateUnit:    (id: string, data: any) => apiClient.patch(`/curricula/units/${id}`, data),
  deleteUnit:    (id: string)    => apiClient.delete(`/curricula/units/${id}`),
  getLessons:    (unitId: string) => apiClient.get(`/curricula/units/${unitId}/lessons`),
  createLesson:  (unitId: string, data: any) => apiClient.post(`/curricula/units/${unitId}/lessons`, data),
  updateLesson:  (id: string, data: any) => apiClient.patch(`/curricula/lessons/${id}`, data),
  deleteLesson:  (id: string)    => apiClient.delete(`/curricula/lessons/${id}`),
};

// ── Quizzes ──
export const quizzesApi = {
  getByVideo: (videoId: string)                            => apiClient.get(`/quizzes/video/${videoId}`),
  submit:     (quizId: string, answers: Record<string, string>) => apiClient.post(`/quizzes/${quizId}/submit`, { answers }),
  myResults:  ()                                           => apiClient.get('/quizzes/my/results'),
  myProgress: ()                                           => apiClient.get('/quizzes/my/progress'),
};

// ── Users ──
export const usersApi = {
  me:          ()              => apiClient.get('/users/me'),
  updateMe:    (data: any)     => apiClient.patch('/users/me', data),
  history:     ()              => apiClient.get('/users/me/history'),
  getProfile:  (id: string)    => apiClient.get(`/users/${id}`),
  subscribe:   (id: string)    => apiClient.post(`/users/${id}/subscribe`),
};

// ── Admin ──
export const adminApi = {
  metrics:          ()                    => apiClient.get('/admin/metrics'),
  users:            (params?: any)        => apiClient.get('/admin/users', { params }),
  updateUserStatus: (id: string, status: string) => apiClient.patch(`/admin/users/${id}/status`, { status }),
  deleteUser:       (id: string)          => apiClient.delete(`/admin/users/${id}`),
  videos:           (params?: any)        => apiClient.get('/admin/videos', { params }),
  moderateVideo:    (id: string, action: string) => apiClient.post(`/admin/videos/${id}/moderate`, { action }),
};
