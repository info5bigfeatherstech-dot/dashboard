"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAdminCoupon,
  deleteAdminCoupon,
  getAdminCoupons,
  getSeoDevices,
  getSeoLocations,
  getSeoOverview,
  getSeoSources,
  getSeoTraffic,
  toggleAdminCouponStatus,
  updateAdminCoupon,
} from "@/services/grow.service";

export const growKeys = {
  coupons: (params) => ["admin-coupons", params],
  seoOverview: () => ["admin-seo", "overview"],
  seoTraffic: (range) => ["admin-seo", "traffic", range],
  seoDevices: () => ["admin-seo", "devices"],
  seoSources: () => ["admin-seo", "sources"],
  seoLocations: () => ["admin-seo", "locations"],
};

export function useAdminCoupons(params = {}) {
  return useQuery({
    queryKey: growKeys.coupons(params),
    queryFn: () => getAdminCoupons(params),
    placeholderData: (prev) => prev,
  });
}

export function useCreateAdminCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createAdminCoupon,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-coupons"] }),
  });
}

export function useUpdateAdminCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateAdminCoupon,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-coupons"] }),
  });
}

export function useDeleteAdminCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminCoupon,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-coupons"] }),
  });
}

export function useToggleAdminCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: toggleAdminCouponStatus,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-coupons"] }),
  });
}

export function useSeoOverview(enabled = true) {
  return useQuery({
    queryKey: growKeys.seoOverview(),
    queryFn: getSeoOverview,
    enabled,
  });
}

export function useSeoTraffic(range = "7d", enabled = true) {
  return useQuery({
    queryKey: growKeys.seoTraffic(range),
    queryFn: () => getSeoTraffic(range),
    enabled,
  });
}

export function useSeoDevices(enabled = true) {
  return useQuery({
    queryKey: growKeys.seoDevices(),
    queryFn: getSeoDevices,
    enabled,
  });
}

export function useSeoSources(enabled = true) {
  return useQuery({
    queryKey: growKeys.seoSources(),
    queryFn: getSeoSources,
    enabled,
  });
}

export function useSeoLocations(enabled = true) {
  return useQuery({
    queryKey: growKeys.seoLocations(),
    queryFn: getSeoLocations,
    enabled,
  });
}

