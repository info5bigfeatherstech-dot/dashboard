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

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
  toggleAdminCategoryVisibility,
  reorderAdminCategories,
} from "@/services/categories.service";

export function useAdminCategories() {
  return useQuery({
    queryKey: ["admin-categories"],
    queryFn: getAdminCategories,
  });
}

export function useCreateAdminCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createAdminCategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useUpdateAdminCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, formData }) => updateAdminCategory(id, formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useDeleteAdminCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminCategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useToggleAdminCategoryVisibility() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isHidden }) =>
      toggleAdminCategoryVisibility(id, isHidden),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useReorderAdminCategories() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reorderAdminCategories,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-categories"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}
