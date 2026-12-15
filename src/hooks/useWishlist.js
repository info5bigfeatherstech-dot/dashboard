"use client";

import { useQuery } from "@tanstack/react-query";
import { getWishlist, getWishlistStats } from "@/services/wishlist.service";

export const wishlistKeys = {
  all: ["wishlist"],
  list: (params) => ["wishlist", "list", params],
  stats: () => ["wishlist", "stats"],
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
