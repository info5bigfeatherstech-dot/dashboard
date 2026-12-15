"use client";

import { useQuery } from "@tanstack/react-query";
import { getOrders, getOrderStats } from "@/services/orders.service";

export const orderKeys = {
  all: ["orders"],
  list: (params) => ["orders", "list", params],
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
