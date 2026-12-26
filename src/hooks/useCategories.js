"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getAllCategories,
  getCategoryById,
  getCategoryBySlug,
} from "@/services/categories.service";

export const CATEGORY_KEYS = {
  all: ["categories", "all"],
  byId: (id) => ["categories", "id", id],
  bySlug: (slug) => ["categories", "slug", slug],
};

export function useCategories() {
  return useQuery({
    queryKey: CATEGORY_KEYS.all,
    queryFn: getAllCategories,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCategoryById(id) {
  return useQuery({
    queryKey: CATEGORY_KEYS.byId(id),
    queryFn: () => getCategoryById(id),
    enabled: Boolean(id),
  });
}

export function useCategoryBySlug(slug) {
  return useQuery({
    queryKey: CATEGORY_KEYS.bySlug(slug),
    queryFn: () => getCategoryBySlug(slug),
    enabled: Boolean(slug),
  });
}
