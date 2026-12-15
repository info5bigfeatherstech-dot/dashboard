"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getReviews,
  getReviewStats,
  updateReviewStatus,
} from "@/services/reviews.service";

export const reviewKeys = {
  all: ["reviews"],
  list: (params) => ["reviews", "list", params],
  stats: () => ["reviews", "stats"],
};

export function useReviews(params) {
  return useQuery({
    queryKey: reviewKeys.list(params),
    queryFn: () => getReviews(params),
    placeholderData: (prev) => prev,
  });
}

export function useReviewStats() {
  return useQuery({
    queryKey: reviewKeys.stats(),
    queryFn: getReviewStats,
  });
}

export function useUpdateReviewStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateReviewStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}
