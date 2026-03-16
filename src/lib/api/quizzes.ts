import apiClient from './client';
export const quizzesApi = {
  getByVideo: (videoId: string) => apiClient.get(`/quizzes/video/${videoId}`).then(r => r.data.data),
  submit: (quizId: string, answers: Record<string, string>) =>
    apiClient.post(`/quizzes/${quizId}/submit`, { answers }).then(r => r.data.data),
  myProgress: () => apiClient.get('/quizzes/progress/me').then(r => r.data.data),
};
