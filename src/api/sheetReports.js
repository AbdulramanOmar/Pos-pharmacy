import api from './axios';

export const sheetReportsApi = {
  getDetailedSales: (params) => api.get('/sheet-reports/detailed-sales', { params }).then((res) => res.data),
  getMedicinePrices: () => api.get('/sheet-reports/medicine-prices').then((res) => res.data),
  getCurrentStock: () => api.get('/sheet-reports/current-stock').then((res) => res.data),
  getExpiryBatches: () => api.get('/sheet-reports/expiry-batches').then((res) => res.data),
  getShortages: () => api.get('/sheet-reports/shortages').then((res) => res.data),
  getPurchaseSuppliers: (params) => api.get('/sheet-reports/purchase-suppliers', { params }).then((res) => res.data),
};
