import api from './axios';

export const activeIngredientsApi = {
  getAll: (params) => api.get('/active-ingredients', { params }).then((res) => res.data),
  getById: (id) => api.get(`/active-ingredients/${id}`).then((res) => res.data),
  create: (data) => api.post('/active-ingredients', data).then((res) => res.data),
  update: (id, data) => api.put(`/active-ingredients/${id}`, data).then((res) => res.data),
  delete: (id) => api.delete(`/active-ingredients/${id}`).then((res) => res.data),
  getProducts: (id) => api.get(`/active-ingredients/${id}/products`).then((res) => res.data),
};
