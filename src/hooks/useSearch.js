"use client";

import { useQuery } from "@tanstack/react-query";
import { searchProducts } from "@/services/search.service";

export function useSearchProducts(query, page = 1, limit = 12) {
  const trimmed = String(query || "").trim();
  return useQuery({
    queryKey: ["products", "search", "normalized", trimmed, page, limit],
    queryFn: () => searchProducts({ q: trimmed, page, limit }),
    enabled: trimmed.length > 0,
    staleTime: 60 * 1000,
  });
}
