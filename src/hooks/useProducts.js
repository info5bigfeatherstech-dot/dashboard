"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { searchProducts } from "@/services/search.service";
import {
  getProducts,
  getAllStorefrontProducts,
  getProductsByCategory,
  getProductsByTag,
  getProductById,
  getProductReviews,
  getProductStats,
  getPublicCoupons,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/services/products.service";

export const productKeys = {
  all: ["products"],
  list: (params) => ["products", "list", params],
  storefrontAll: (filters) => ["products", "storefront", "all", filters],
  byCategory: (params) => ["products", "category", params],
  byTag: (params) => ["products", "tag", params],
  detail: (id) => ["products", "detail", id],
  reviews: (id) => ["products", "reviews", id],
  coupons: () => ["public", "coupons"],
  stats: () => ["products", "stats"],
};

export function useProducts(params) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => getProducts(params),
    placeholderData: (prev) => prev,
  });
}

export function useStorefrontProducts(filters = {}) {
  return useQuery({
    queryKey: productKeys.storefrontAll(filters),
    queryFn: () => getAllStorefrontProducts(filters),
    staleTime: 5 * 60 * 1000,
  });
}

export function useInfiniteStorefrontProducts({
  limit = 20,
  category = "All",
  search = "",
  maxPrice = 0,
} = {}) {
  const cleanSearch = String(search || "").trim();
  const cleanCategory = String(category || "All");

  return useInfiniteQuery({
    queryKey: [
      "products",
      "infinite",
      {
        limit,
        category: cleanCategory,
        search: cleanSearch,
        maxPrice,
      },
    ],
    initialPageParam: 1,
    queryFn: async ({ pageParam = 1 }) => {
      if (cleanSearch) {
        return searchProducts({
          q: cleanSearch,
          page: pageParam,
          limit,
        });
      }
      if (cleanCategory.toLowerCase() !== "all") {
        return getProductsByCategory({
          slug: cleanCategory,
          page: pageParam,
          limit,
        });
      }
      return getAllStorefrontProducts({
        page: pageParam,
        limit,
        ...(maxPrice > 0 ? { maxPrice } : {}),
      });
    },
    getNextPageParam: (lastPage, allPages) => {
      const items = lastPage?.products || lastPage?.data || [];
      const pagination = lastPage?.pagination;
      if (pagination && typeof pagination.hasMore === "boolean") {
        return pagination.hasMore ? allPages.length + 1 : undefined;
      }
      if (typeof lastPage?.hasMore === "boolean") {
        return lastPage.hasMore ? allPages.length + 1 : undefined;
      }
      const total = Number(lastPage?.total ?? pagination?.total ?? 0);
      if (total > 0) {
        const loaded = allPages.reduce(
          (sum, p) => sum + (p?.products?.length || p?.data?.length || 0),
          0
        );
        return loaded < total ? allPages.length + 1 : undefined;
      }
      return items.length >= limit ? allPages.length + 1 : undefined;
    },
    placeholderData: (prev) => prev,
    staleTime: 5 * 60 * 1000,
  });
}

export function useProductsByCategory({ slug, page = 1, limit = 24, tags = "" }) {
  return useQuery({
    queryKey: productKeys.byCategory({ slug, page, limit, tags }),
    queryFn: () => getProductsByCategory({ slug, page, limit, tags }),
    enabled: Boolean(slug) && slug.toLowerCase() !== "all",
    staleTime: 5 * 60 * 1000,
  });
}

export function useProductsByTag({ tag, page = 1, limit = 12 }) {
  return useQuery({
    queryKey: productKeys.byTag({ tag, page, limit }),
    queryFn: () => getProductsByTag({ tag, page, limit }),
    enabled: Boolean(tag),
    staleTime: 5 * 60 * 1000,
  });
}

export function useProduct(id) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => getProductById(id),
    enabled: Boolean(id),
  });
}

export function useProductReviews(productId) {
  return useQuery({
    queryKey: productKeys.reviews(productId),
    queryFn: () => getProductReviews(productId),
    enabled: Boolean(productId),
  });
}

export function usePublicCoupons() {
  return useQuery({
    queryKey: productKeys.coupons(),
    queryFn: getPublicCoupons,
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


// ── Admin Products Hooks ────────────────────────────────────────────────────
import {
  getAdminProducts,
  getAdminLowStockProducts,
  getAdminActiveProductsCount,
  toggleAdminProductFeatured,
  changeAdminProductStatus,
  softDeleteAdminProduct,
  createAdminProduct,
  updateAdminProduct,
} from "@/services/products.service";

export const adminProductKeys = {
  all: ["admin-products"],
  list: (params) => ["admin-products", "list", params],
  lowStock: (params) => ["admin-products", "low-stock", params],
  activeCount: () => ["admin-products", "active-count"],
};

export function useAdminProducts(params = {}) {
  return useQuery({
    queryKey: adminProductKeys.list(params),
    queryFn: () => getAdminProducts(params),
    placeholderData: (prev) => prev,
  });
}

export function useAdminLowStockProducts(params = {}, enabled = true) {
  return useQuery({
    queryKey: adminProductKeys.lowStock(params),
    queryFn: () => getAdminLowStockProducts(params),
    enabled,
    placeholderData: (prev) => prev,
  });
}

export function useAdminActiveProductsCount() {
  return useQuery({
    queryKey: adminProductKeys.activeCount(),
    queryFn: getAdminActiveProductsCount,
  });
}

export function useToggleAdminProductFeatured() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ slug, isFeatured }) =>
      toggleAdminProductFeatured(slug, isFeatured),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}

export function useChangeAdminProductStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ slug, status }) => changeAdminProductStatus(slug, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}

export function useSoftDeleteAdminProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: softDeleteAdminProduct,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}

export function useCreateAdminProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createAdminProduct,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}

export function useUpdateAdminProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ slug, formData }) => updateAdminProduct(slug, formData),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}

import {
  bulkUpdateAdminProductStatus,
  bulkUpdateAdminProductFlags,
} from "@/services/products.service";

export function useBulkUpdateAdminProductStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: bulkUpdateAdminProductStatus,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}

export function useBulkUpdateAdminProductFlags() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: bulkUpdateAdminProductFlags,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}

import {
  getAdminArchivedProducts,
  restoreAdminArchivedProduct,
  hardDeleteAdminArchivedProduct,
  bulkRestoreAdminArchivedProducts,
  bulkHardDeleteAdminArchivedProducts,
} from "@/services/products.service";

export function useAdminArchivedProducts(params = {}, enabled = true) {
  return useQuery({
    queryKey: ["admin-products", "archived", params],
    queryFn: () => getAdminArchivedProducts(params),
    enabled,
    placeholderData: (prev) => prev,
  });
}

export function useRestoreAdminArchivedProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: restoreAdminArchivedProduct,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}

export function useHardDeleteAdminArchivedProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: hardDeleteAdminArchivedProduct,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}

export function useBulkRestoreAdminArchivedProducts() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: bulkRestoreAdminArchivedProducts,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}

export function useBulkHardDeleteAdminArchivedProducts() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: bulkHardDeleteAdminArchivedProducts,
    onSuccess: () => qc.invalidateQueries({ queryKey: adminProductKeys.all }),
  });
}
