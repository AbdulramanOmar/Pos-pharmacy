import api from './axios';

export const suppliersApi = {
  getAll: (params) => api.get('/suppliers', { params }).then((res) => res.data),
  getById: (id) => api.get(`/suppliers/${id}`).then((res) => res.data),
  create: (data) => api.post('/suppliers', data).then((res) => res.data),
  update: (id, data) => api.put(`/suppliers/${id}`, data).then((res) => res.data),
  delete: (id) => api.delete(`/suppliers/${id}`).then((res) => res.data),
};
