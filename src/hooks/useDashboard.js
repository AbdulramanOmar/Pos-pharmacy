import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api/dashboard';

export function useDashboardStats(period = 'week') {
  return useQuery({
    queryKey: ['dashboard', 'stats', period],
    queryFn: () => dashboardApi.getStats(period),
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}

export function useDashboardCharts() {
  return useQuery({
    queryKey: ['dashboard', 'charts'],
    queryFn: () => dashboardApi.getChartData(),
    refetchInterval: 60000, // Refresh every minute
  });
}
