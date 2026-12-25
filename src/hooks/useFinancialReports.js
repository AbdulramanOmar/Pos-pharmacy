import { useQuery } from '@tanstack/react-query';
import { financialReportsApi } from '../api/financialReports';

export function useFinancialSummary(params) {
  return useQuery({
    queryKey: ['financialReports', 'summary', params],
    queryFn: () => financialReportsApi.getSummary(params),
  });
}

export function useFinancialDailyBreakdown(params) {
  return useQuery({
    queryKey: ['financialReports', 'dailyBreakdown', params],
    queryFn: () => financialReportsApi.getDailyBreakdown(params),
  });
}

export function useCategoryProfits(params) {
  return useQuery({
    queryKey: ['financialReports', 'categoryProfits', params],
    queryFn: () => financialReportsApi.getCategoryProfits(params),
  });
}

export function useTopProfitableProducts(params) {
  return useQuery({
    queryKey: ['financialReports', 'topProfitable', params],
    queryFn: () => financialReportsApi.getTopProfitable(params),
  });
}
