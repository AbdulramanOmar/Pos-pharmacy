import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { batchesApi } from '../api/batches';

export function useBatches(params = {}) {
  return useQuery({
    queryKey: ['batches', params],
    queryFn: () => batchesApi.getAll(params),
  });
}

export function useBatchStatusCounts() {
  return useQuery({
    queryKey: ['batches', 'counts'],
    queryFn: () => batchesApi.getCounts(),
  });
}

export function useExpiringBatches(daysOrParams = {}, options = {}) {
  // Accept either a number (days) or a params object
  const params = typeof daysOrParams === 'number' 
    ? { days: daysOrParams } 
    : daysOrParams;
  return useQuery({
    queryKey: ['batches', 'expiring', params],
    queryFn: () => batchesApi.getExpiring(params),
    ...options,
  });
}

export function useExpiredBatches() {
  return useQuery({
    queryKey: ['batches', 'expired'],
    queryFn: () => batchesApi.getExpired(),
  });
}

export function useBatch(id) {
  return useQuery({
    queryKey: ['batch', id],
    queryFn: () => batchesApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => batchesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] });
    },
  });
}

export function useUpdateBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => batchesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] });
    },
  });
}

export function useDeleteBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => batchesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] });
    },
  });
}

export function useReportDamage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => batchesApi.reportDamage(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] });
    },
  });
}
