import api from './axios';

export const dashboardApi = {
  getStats: (period = 'week') =>
    api.get('/dashboard/stats', { params: { period } }).then((res) => res.data),
  getChartData: () => api.get('/dashboard/charts').then((res) => res.data),
};
