"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getTemplates,
  getWebsiteConfig,
  saveWebsiteConfig,
  activateTemplate,
} from "@/services/website.service";

export const websiteKeys = {
  templates: ["website", "templates"],
  config: ["website", "config"],
};

export function useTemplates() {
  return useQuery({
    queryKey: websiteKeys.templates,
    queryFn: getTemplates,
  });
}

export function useWebsiteConfig() {
  return useQuery({
    queryKey: websiteKeys.config,
    queryFn: getWebsiteConfig,
  });
}

export function useSaveWebsiteConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveWebsiteConfig,
    onSuccess: (res) => {
      queryClient.setQueryData(websiteKeys.config, res);
    },
  });
}

export function useActivateTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: activateTemplate,
    onSuccess: (res) => {
      queryClient.setQueryData(websiteKeys.config, res);
    },
  });
}
