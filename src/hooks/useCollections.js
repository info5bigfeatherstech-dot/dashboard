"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCollections, createCollection } from "@/services/collections.service";

export const collectionKeys = {
  all: ["collections"],
  list: (params) => ["collections", "list", params],
};

export function useCollections(params) {
  return useQuery({
    queryKey: collectionKeys.list(params),
    queryFn: () => getCollections(params),
    placeholderData: (prev) => prev,
  });
}

export function useCreateCollection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCollection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: collectionKeys.all });
    },
  });
}
