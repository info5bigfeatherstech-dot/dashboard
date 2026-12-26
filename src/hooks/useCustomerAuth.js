"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  forgotPasswordFindUser,
  forgotPasswordResetDirect,
  getCustomerProfile,
  googleLoginCustomer,
  loginCustomer,
  logoutCustomer,
  registerCustomer,
  updateCustomerProfile,
} from "@/services/customerAuth.service";
import { useCustomerAuthStore } from "@/store/useCustomerAuthStore";

export const CUSTOMER_KEYS = {
  profile: ["customer", "profile"],
};

export function useCustomerProfile(enabled = true) {
  const isAuthenticated = useCustomerAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: CUSTOMER_KEYS.profile,
    queryFn: getCustomerProfile,
    enabled: enabled && isAuthenticated,
  });
}

export function useCustomerLogin() {
  const setAuth = useCustomerAuthStore((s) => s.setAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginCustomer,
    onSuccess: (res) => {
      setAuth({ user: res.user, accessToken: res.accessToken });
      queryClient.invalidateQueries({ queryKey: CUSTOMER_KEYS.profile });
      queryClient.invalidateQueries({ queryKey: ["customer", "addresses"] });
    },
  });
}

export function useCustomerRegister() {
  const setAuth = useCustomerAuthStore((s) => s.setAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: registerCustomer,
    onSuccess: (res) => {
      setAuth({ user: res.user, accessToken: res.accessToken });
      queryClient.invalidateQueries({ queryKey: CUSTOMER_KEYS.profile });
      queryClient.invalidateQueries({ queryKey: ["customer", "addresses"] });
    },
  });
}

export function useGoogleCustomerLogin() {
  const setAuth = useCustomerAuthStore((s) => s.setAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: googleLoginCustomer,
    onSuccess: (res) => {
      setAuth({ user: res.user, accessToken: res.accessToken });
      queryClient.invalidateQueries({ queryKey: CUSTOMER_KEYS.profile });
      queryClient.invalidateQueries({ queryKey: ["customer", "addresses"] });
    },
  });
}

export function useUpdateCustomerProfile() {
  const setUser = useCustomerAuthStore((s) => s.setUser);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCustomerProfile,
    onSuccess: (res) => {
      if (res?.user) setUser(res.user);
      queryClient.invalidateQueries({ queryKey: CUSTOMER_KEYS.profile });
    },
  });
}

export function useCustomerLogout() {
  const clearAuth = useCustomerAuthStore((s) => s.clearAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutCustomer,
    onSuccess: () => {
      clearAuth();
      queryClient.removeQueries({ queryKey: ["customer"] });
    },
  });
}

export function useForgotPasswordFindUser() {
  return useMutation({
    mutationFn: forgotPasswordFindUser,
  });
}

export function useForgotPasswordResetDirect() {
  return useMutation({
    mutationFn: forgotPasswordResetDirect,
  });
}
