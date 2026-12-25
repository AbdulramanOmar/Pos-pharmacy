import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { activeIngredientsApi } from '../api/activeIngredients';

export function useActiveIngredients(params) {
  return useQuery({
    queryKey: ['activeIngredients', params],
    queryFn: () => activeIngredientsApi.getAll(params),
  });
}

export function useActiveIngredientProducts(id) {
  return useQuery({
    queryKey: ['activeIngredientProducts', id],
    queryFn: () => activeIngredientsApi.getProducts(id),
    enabled: !!id,
  });
}

export function useCreateActiveIngredient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => activeIngredientsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeIngredients'] });
    },
  });
}

export function useUpdateActiveIngredient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => activeIngredientsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeIngredients'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useDeleteActiveIngredient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => activeIngredientsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeIngredients'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}
