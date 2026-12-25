import api from './axios';

export const financialReportsApi = {
  getSummary: (params) => api.get('/financial-reports/summary', { params }).then((res) => res.data),
  getDailyBreakdown: (params) => api.get('/financial-reports/daily-breakdown', { params }).then((res) => res.data),
  getCategoryProfits: (params) => api.get('/financial-reports/category-profits', { params }).then((res) => res.data),
  getTopProfitable: (params) => api.get('/financial-reports/top-profitable', { params }).then((res) => res.data),
};
