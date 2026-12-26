"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addToWishlistApi,
  fetchCustomerWishlistApi,
  getWishlist,
  getWishlistStats,
  mergeWishlistApi,
  removeFromWishlistApi,
} from "@/services/wishlist.service";
import { useShopStore } from "@/store/useShopStore";

export const wishlistKeys = {
  all: ["wishlist"],
  list: (params) => ["wishlist", "list", params],
  stats: () => ["wishlist", "stats"],
  customer: () => ["customer", "wishlist"],
};

export function useWishlist(params) {
  return useQuery({
    queryKey: wishlistKeys.list(params),
    queryFn: () => getWishlist(params),
    placeholderData: (prev) => prev,
  });
}

export function useWishlistStats() {
  return useQuery({
    queryKey: wishlistKeys.stats(),
    queryFn: getWishlistStats,
  });
}

export function useCustomerWishlist() {
  return useQuery({
    queryKey: wishlistKeys.customer(),
    queryFn: fetchCustomerWishlistApi,
    refetchOnMount: "always",
  });
}

export function useToggleWishlist() {
  const queryClient = useQueryClient();
  const toggleWishlistStore = useShopStore((s) => s.toggleWishlist);

  return useMutation({
    mutationFn: async ({ productSlug, variantId, currentlyWishlisted }) => {
      if (currentlyWishlisted) {
        return removeFromWishlistApi({ productSlug });
      }
      return addToWishlistApi({ productSlug, variantId });
    },
    onMutate: ({ productSlug, product }) => {
      if (product) toggleWishlistStore(product);
      else if (productSlug) toggleWishlistStore(productSlug);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: wishlistKeys.customer() });
    },
  });
}

export function useMergeWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mergeWishlistApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: wishlistKeys.customer() });
    },
  });
}
