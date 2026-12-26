"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import {
  abandonOnlineCheckout,
  confirmCheckoutQuoteApi,
  fetchCustomerOrderByIdApi,
  fetchCustomerOrdersApi,
  getAvailableCouponsApi,
  getCheckoutQuote,
  getCheckoutSettings,
  getRazorpayKey,
  placeOrderApi,
  trackCustomerOrderApi,
  validateCouponApi,
  verifyRazorpayPayment,
} from "@/services/checkout.service";

export function useCheckoutSettings() {
  return useQuery({
    queryKey: ["checkout", "settings"],
    queryFn: getCheckoutSettings,
  });
}

export function useCheckoutQuote() {
  return useMutation({
    mutationFn: getCheckoutQuote,
  });
}

export function useConfirmCheckoutQuote() {
  return useMutation({
    mutationFn: confirmCheckoutQuoteApi,
  });
}

export function usePlaceOrder() {
  return useMutation({
    mutationFn: placeOrderApi,
  });
}

export function useRazorpayKey() {
  return useMutation({
    mutationFn: getRazorpayKey,
  });
}

export function useVerifyRazorpayPayment() {
  return useMutation({
    mutationFn: verifyRazorpayPayment,
  });
}

export function useAbandonOnlineCheckout() {
  return useMutation({
    mutationFn: abandonOnlineCheckout,
  });
}

export function useAvailableCoupons(enabled = true) {
  return useQuery({
    queryKey: ["checkout", "coupons"],
    queryFn: getAvailableCouponsApi,
    enabled,
  });
}

export function useValidateCoupon() {
  return useMutation({
    mutationFn: validateCouponApi,
  });
}

export function useCustomerOrders(enabled = true) {
  return useQuery({
    queryKey: ["customer", "orders", "enriched"],
    queryFn: () => fetchCustomerOrdersApi({ page: 1, limit: 20 }),
    enabled,
    refetchOnMount: "always",
  });
}

export function useCustomerOrderDetail(orderId, enabled = true) {
  return useQuery({
    queryKey: ["customer", "order", orderId],
    queryFn: () => fetchCustomerOrderByIdApi(orderId),
    enabled: Boolean(orderId) && enabled,
  });
}

export function useTrackCustomerOrder(orderId, enabled = true) {
  return useQuery({
    queryKey: ["customer", "order-track", orderId],
    queryFn: () => trackCustomerOrderApi(orderId),
    enabled: Boolean(orderId) && enabled,
  });
}
