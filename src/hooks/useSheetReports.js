import { useQuery } from '@tanstack/react-query';
import { sheetReportsApi } from '../api/sheetReports';

export function useDetailedSalesReport(params, enabled = true) {
  return useQuery({
    queryKey: ['sheetReports', 'detailedSales', params],
    queryFn: () => sheetReportsApi.getDetailedSales(params),
    enabled,
  });
}

export function useMedicinePriceListReport(enabled = true) {
  return useQuery({
    queryKey: ['sheetReports', 'medicinePrices'],
    queryFn: () => sheetReportsApi.getMedicinePrices(),
    enabled,
  });
}

export function useCurrentStockReport(enabled = true) {
  return useQuery({
    queryKey: ['sheetReports', 'currentStock'],
    queryFn: () => sheetReportsApi.getCurrentStock(),
    enabled,
  });
}

export function useExpiryBatchReport(enabled = true) {
  return useQuery({
    queryKey: ['sheetReports', 'expiryBatches'],
    queryFn: () => sheetReportsApi.getExpiryBatches(),
    enabled,
  });
}

export function useShortageReport(enabled = true) {
  return useQuery({
    queryKey: ['sheetReports', 'shortages'],
    queryFn: () => sheetReportsApi.getShortages(),
    enabled,
  });
}

export function usePurchaseSupplierReport(params, enabled = true) {
  return useQuery({
    queryKey: ['sheetReports', 'purchaseSuppliers', params],
    queryFn: () => sheetReportsApi.getPurchaseSuppliers(params),
    enabled,
  });
}
