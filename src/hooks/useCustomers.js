"use client";

import { useQuery } from "@tanstack/react-query";
import { getCustomers, getCustomerStats } from "@/services/customers.service";

export const customerKeys = {
  all: ["customers"],
  list: (params) => ["customers", "list", params],
  stats: () => ["customers", "stats"],
};

export function useCustomers(params) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => getCustomers(params),
    placeholderData: (prev) => prev,
  });
}

export function useCustomerStats() {
  return useQuery({
    queryKey: customerKeys.stats(),
    queryFn: getCustomerStats,
  });
}
