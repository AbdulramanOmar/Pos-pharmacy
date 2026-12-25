import api from './axios';

export const batchesApi = {
  getAll: (params) => api.get('/batches', { params }).then((res) => res.data),
  getCounts: () => api.get('/batches/counts').then((res) => res.data),
  getById: (id) => api.get(`/batches/${id}`).then((res) => res.data),
  create: (data) => api.post('/batches', data).then((res) => res.data),
  update: (id, data) => api.put(`/batches/${id}`, data).then((res) => res.data),
  delete: (id) => api.delete(`/batches/${id}`).then((res) => res.data),
  reportDamage: (id, data) => api.post(`/batches/${id}/damage`, data).then((res) => res.data),
  getExpiring: (params) => api.get('/batches/expiring', { params }).then((res) => res.data),
  getExpired: () => api.get('/batches/expired').then((res) => res.data),
};
