"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "@/lib/toast";
import {
  addToCartApi,
  clearCartApi,
  fetchCartApi,
  mergeCartApi,
  removeCartItemApi,
  updateCartItemApi,
} from "@/services/cart.service";
import { useShopStore } from "@/store/useShopStore";
import { useCustomerAuthStore } from "@/store/useCustomerAuthStore";

export const CART_KEYS = {
  all: ["customer", "cart"],
};

export function normalizeServerCartItems(res) {
  const items = res?.cart?.items || res?.items;
  if (!Array.isArray(items)) return null;
  return items.map((item) => {
    const prod =
      (item?.product && typeof item.product === "object" ? item.product : null) ||
      (item?.productId && typeof item.productId === "object"
        ? item.productId
        : null);
    const variantObj =
      (item?.variant && typeof item.variant === "object" ? item.variant : null) ||
      (item?.variantId && typeof item.variantId === "object"
        ? item.variantId
        : null);
    const rawProductId = prod?._id || prod?.id || item?.productId || item?.id;
    const rawVariantId =
      variantObj?._id || variantObj?.id || item?.variantId || undefined;
    const firstImg =
      item?.image ||
      item?.productImage ||
      variantObj?.images?.[0]?.url ||
      prod?.variants?.[0]?.images?.[0]?.url ||
      prod?.seo?.og_image ||
      "";
    const priceObj =
      item?.price && typeof item.price === "object" ? item.price : null;
    const rawPrice =
      priceObj?.current ??
      priceObj?.sale ??
      priceObj?.base ??
      variantObj?.price?.current ??
      variantObj?.price?.sale ??
      variantObj?.price?.base ??
      variantObj?.finalPrice ??
      (typeof item?.price === "number" ? item.price : undefined) ??
      item?.unitPrice ??
      item?.effectivePrice ??
      item?.salePrice ??
      prod?.variants?.[0]?.price?.current ??
      prod?.variants?.[0]?.price?.sale ??
      prod?.variants?.[0]?.price?.base ??
      0;
    const price = Number(rawPrice);
    return {
      id: rawProductId,
      productId: rawProductId,
      productSlug:
        item?.productSlug || item?._productSlug || prod?.slug || rawProductId,
      variantId: rawVariantId,
      name:
        item?.name ||
        item?.title ||
        prod?.name ||
        prod?.title ||
        "Product",
      subtitle: item?.subtitle || prod?.subtitle || prod?.brand || "",
      price: Number.isFinite(price) ? price : 0,
      image: firstImg,
      category:
        item?.category ||
        (typeof prod?.category === "object" ? prod?.category?.name : prod?.category) ||
        "",
      quantity: Number(item?.quantity || 1),
    };
  });
}

export function useCartQuery() {
  const isAuthenticated = useCustomerAuthStore((s) => s.isAuthenticated);
  const setCart = useShopStore((s) => s.setCart);

  const query = useQuery({
    queryKey: [...CART_KEYS.all, isAuthenticated ? "auth" : "guest"],
    queryFn: fetchCartApi,
  });

  useEffect(() => {
    if (!isAuthenticated || !query.data) return;
    const normalized = normalizeServerCartItems(query.data);
    if (normalized) {
      setCart(normalized);
    }
  }, [isAuthenticated, query.data, setCart]);

  return query;
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  const addToCartStore = useShopStore((s) => s.addToCart);

  return useMutation({
    mutationFn: addToCartApi,
    onMutate: ({ product, quantity = 1 }) => {
      const prevCart = useShopStore.getState().cart;
      if (product) addToCartStore(product, quantity);
      return { prevCart };
    },
    onSuccess: (res) => {
      const normalized = normalizeServerCartItems(res);
      if (normalized) useShopStore.getState().setCart(normalized);
      queryClient.invalidateQueries({ queryKey: CART_KEYS.all });
    },
    onError: (err, _vars, context) => {
      if (context?.prevCart) {
        useShopStore.getState().setCart(context.prevCart);
      }
      toast.error(err?.message || "Failed to add product to cart");
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  const updateQuantityStore = useShopStore((s) => s.updateQuantity);

  return useMutation({
    mutationFn: updateCartItemApi,
    onMutate: ({ productId, quantity }) => {
      const prevCart = useShopStore.getState().cart;
      updateQuantityStore(productId, quantity);
      return { prevCart };
    },
    onSuccess: (res) => {
      const normalized = normalizeServerCartItems(res);
      if (normalized) useShopStore.getState().setCart(normalized);
      queryClient.invalidateQueries({ queryKey: CART_KEYS.all });
    },
    onError: (err, _vars, context) => {
      if (context?.prevCart) {
        useShopStore.getState().setCart(context.prevCart);
      }
      toast.error(err?.message || "Failed to update cart");
    },
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  const removeFromCartStore = useShopStore((s) => s.removeFromCart);

  return useMutation({
    mutationFn: removeCartItemApi,
    onMutate: ({ productId }) => {
      const prevCart = useShopStore.getState().cart;
      removeFromCartStore(productId);
      return { prevCart };
    },
    onSuccess: (res) => {
      const normalized = normalizeServerCartItems(res);
      if (normalized) useShopStore.getState().setCart(normalized);
      queryClient.invalidateQueries({ queryKey: CART_KEYS.all });
    },
    onError: (err, _vars, context) => {
      if (context?.prevCart) {
        useShopStore.getState().setCart(context.prevCart);
      }
      toast.error(err?.message || "Failed to remove item from cart");
    },
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();
  const clearCartStore = useShopStore((s) => s.clearCart);

  return useMutation({
    mutationFn: clearCartApi,
    onMutate: () => {
      clearCartStore();
    },
    onSuccess: (res) => {
      const normalized = normalizeServerCartItems(res);
      if (normalized) useShopStore.getState().setCart(normalized);
      queryClient.invalidateQueries({ queryKey: CART_KEYS.all });
    },
  });
}

export function useMergeCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: mergeCartApi,
    onSuccess: (res) => {
      const normalized = normalizeServerCartItems(res);
      if (normalized) useShopStore.getState().setCart(normalized);
      queryClient.invalidateQueries({ queryKey: CART_KEYS.all });
    },
  });
}
