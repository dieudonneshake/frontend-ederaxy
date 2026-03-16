import apiClient from './client';

export const curriculaApi = {
  list: (tree = false) =>
    apiClient.get('/curricula', { params: { tree } }).then(r => r.data.data),

  getOne: (id: string) =>
    apiClient.get(`/curricula/${id}`).then(r => r.data.data),

  browseLevel: (levelId: string) =>
    apiClient.get(`/curricula/level/${levelId}/browse`).then(r => r.data.data),

  create: (dto: any) => apiClient.post('/curricula', dto).then(r => r.data.data),
  update: (id: string, dto: any) => apiClient.patch(`/curricula/${id}`, dto).then(r => r.data.data),
  remove: (id: string) => apiClient.delete(`/curricula/${id}`),

  createCycle: (curriculumId: string, dto: any) => apiClient.post(`/curricula/${curriculumId}/cycles`, dto).then(r => r.data.data),
  updateCycle: (id: string, dto: any) => apiClient.patch(`/curricula/cycles/${id}`, dto).then(r => r.data.data),
  removeCycle: (id: string) => apiClient.delete(`/curricula/cycles/${id}`),

  createLevel: (cycleId: string, dto: any) => apiClient.post(`/curricula/cycles/${cycleId}/levels`, dto).then(r => r.data.data),
  updateLevel: (id: string, dto: any) => apiClient.patch(`/curricula/levels/${id}`, dto).then(r => r.data.data),
  removeLevel: (id: string) => apiClient.delete(`/curricula/levels/${id}`),

  createSubject: (curriculumId: string, dto: any) => apiClient.post(`/curricula/${curriculumId}/subjects`, dto).then(r => r.data.data),
  updateSubject: (id: string, dto: any) => apiClient.patch(`/curricula/subjects/${id}`, dto).then(r => r.data.data),
  removeSubject: (id: string) => apiClient.delete(`/curricula/subjects/${id}`),

  createUnit: (subjectId: string, dto: any) => apiClient.post(`/curricula/subjects/${subjectId}/units`, dto).then(r => r.data.data),
  updateUnit: (id: string, dto: any) => apiClient.patch(`/curricula/units/${id}`, dto).then(r => r.data.data),
  removeUnit: (id: string) => apiClient.delete(`/curricula/units/${id}`),

  createLesson: (unitId: string, dto: any) => apiClient.post(`/curricula/units/${unitId}/lessons`, dto).then(r => r.data.data),
  updateLesson: (id: string, dto: any) => apiClient.patch(`/curricula/lessons/${id}`, dto).then(r => r.data.data),
  removeLesson: (id: string) => apiClient.delete(`/curricula/lessons/${id}`),
};
