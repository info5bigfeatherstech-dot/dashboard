"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getHomeOverview,
  getGrowOverview,
  getUtilitiesList,
  getEcommerceOverview,
  getMarketingOverview,
  getStoreSettings,
} from "@/services/modules.service";

export function useHomeOverview() {
  return useQuery({ queryKey: ["home", "overview"], queryFn: getHomeOverview });
}

export function useGrowOverview() {
  return useQuery({ queryKey: ["grow", "overview"], queryFn: getGrowOverview });
}

export function useUtilitiesList() {
  return useQuery({ queryKey: ["utilities", "list"], queryFn: getUtilitiesList });
}

export function useEcommerceOverview() {
  return useQuery({ queryKey: ["ecommerce", "overview"], queryFn: getEcommerceOverview });
}

export function useMarketingOverview() {
  return useQuery({ queryKey: ["marketing", "overview"], queryFn: getMarketingOverview });
}

export function useStoreSettings() {
  return useQuery({ queryKey: ["settings", "store"], queryFn: getStoreSettings });
}
