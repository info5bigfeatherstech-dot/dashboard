"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getOrders,
  getOrderStats,
  getOrderById,
  confirmOrder,
  updateOrderDetails,
} from "@/services/orders.service";

export const orderKeys = {
  all: ["orders"],
  list: (params) => ["orders", "list", params],
  detail: (id) => ["orders", "detail", id],
  stats: () => ["orders", "stats"],
};

export function useOrders(params) {
  return useQuery({
    queryKey: orderKeys.list(params),
    queryFn: () => getOrders(params),
    placeholderData: (prev) => prev,
  });
}

export function useOrderStats() {
  return useQuery({
    queryKey: orderKeys.stats(),
    queryFn: getOrderStats,
  });
}

export function useOrder(id) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => getOrderById(id),
    enabled: Boolean(id),
  });
}

export function useConfirmOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: confirmOrder,
    onSuccess: (res) => {
      const updated = res?.data;
      if (updated) {
        queryClient.setQueryData(orderKeys.detail(updated.id), { data: updated });
        queryClient.setQueriesData({ queryKey: ["orders", "list"] }, (old) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.map((o) => (o.id === updated.id ? updated : o)),
          };
        });
      }
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

export function useUpdateOrderDetails() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => updateOrderDetails(id, payload),
    onSuccess: (res) => {
      const updated = res?.data;
      if (updated) {
        queryClient.setQueryData(orderKeys.detail(updated.id), { data: updated });
        queryClient.setQueriesData({ queryKey: ["orders", "list"] }, (old) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.map((o) => (o.id === updated.id ? updated : o)),
          };
        });
      }
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}
