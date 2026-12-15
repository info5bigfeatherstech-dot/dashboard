"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getProducts,
  getProductStats,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/services/products.service";

export const productKeys = {
  all: ["products"],
  list: (params) => ["products", "list", params],
  stats: () => ["products", "stats"],
};

export function useProducts(params) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => getProducts(params),
    placeholderData: (prev) => prev,
  });
}

export function useProductStats() {
  return useQuery({
    queryKey: productKeys.stats(),
    queryFn: getProductStats,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createProduct,
    onSuccess: (res) => {
      const created = res?.data;
      if (created) {
        queryClient.setQueriesData({ queryKey: ["products", "list"] }, (old) => {
          if (!old) return old;
          return {
            ...old,
            data: [created, ...old.data],
            meta: { ...old.meta, total: (old.meta?.total || 0) + 1 },
          };
        });
      }
      queryClient.invalidateQueries({ queryKey: productKeys.all });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => updateProduct(id, payload),
    onSuccess: (res) => {
      const updated = res?.data;
      if (updated) {
        queryClient.setQueriesData({ queryKey: ["products", "list"] }, (old) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.map((item) => (item.id === updated.id ? updated : item)),
          };
        });
      }
      queryClient.invalidateQueries({ queryKey: productKeys.all });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProduct,
    onSuccess: (_, deletedId) => {
      queryClient.setQueriesData({ queryKey: ["products", "list"] }, (old) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.filter((item) => item.id !== deletedId),
          meta: { ...old.meta, total: Math.max(0, (old.meta?.total || 1) - 1) },
        };
      });
      queryClient.invalidateQueries({ queryKey: productKeys.all });
    },
  });
}
