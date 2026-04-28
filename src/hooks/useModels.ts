import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { modelsAPI } from "../api/apiClient";
import type { Model } from "../types/api";

// Query Hooks
export function useModels() {
  return useQuery({
    queryKey: ["models"],
    queryFn: modelsAPI.getAll,
  });
}

// Mutation Hooks
export function useCreateModel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: modelsAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["models"] });
    },
  });
}

export function useUpdateModel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Model> }) =>
      modelsAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["models"] });
    },
  });
}

export function useDeleteModel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: modelsAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["models"] });
    },
  });
}
