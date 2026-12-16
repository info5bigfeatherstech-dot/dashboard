"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useShopStore = create(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      orders: [],
      isCartOpen: false,
      profile: {
        name: "Aarav Sharma",
        email: "aarav@example.com",
        phone: "+91 98765 43210",
        address: "42 MG Road, Indiranagar",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
      },

      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      setCartOpen: (open) => set({ isCartOpen: open }),

      addToCart: (product, quantity = 1) =>
        set((state) => {
          const existing = state.cart.find((item) => item.id === product.id);
          if (existing) {
            return {
              cart: state.cart.map((item) =>
                item.id === product.id
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }
          return {
            cart: [
              ...state.cart,
              {
                id: product.id,
                name: product.name,
                subtitle: product.subtitle || "",
                price: product.price,
                image: product.image || "",
                category: product.category || "",
                quantity,
              },
            ],
          };
        }),

      removeFromCart: (productId) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.id !== productId),
        })),

      updateQuantity: (productId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              cart: state.cart.filter((item) => item.id !== productId),
            };
          }
          return {
            cart: state.cart.map((item) =>
              item.id === productId ? { ...item, quantity } : item
            ),
          };
        }),

      clearCart: () => set({ cart: [] }),

      toggleWishlist: (productId) =>
        set((state) => {
          const exists = state.wishlist.includes(productId);
          return {
            wishlist: exists
              ? state.wishlist.filter((id) => id !== productId)
              : [...state.wishlist, productId],
          };
        }),

      isInWishlist: (productId) => get().wishlist.includes(productId),

      updateProfile: (patch) =>
        set((state) => ({
          profile: { ...state.profile, ...patch },
        })),

      placeOrder: ({ shippingAddress, paymentMethod }) => {
        const state = get();
        const subtotal = state.cart.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        );
        const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;
        const total = subtotal + shipping;

        const newOrder = {
          id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
          date: new Date().toISOString().slice(0, 10),
          status: "CONFIRMED",
          items: state.cart.map((item) => ({ ...item })),
          subtotal,
          shipping,
          total,
          paymentMethod,
          shippingAddress,
        };

        set({
          orders: [newOrder, ...state.orders],
          cart: [],
        });

        return newOrder;
      },
    }),
    {
      name: "digital-showroom-shop-store",
      partialize: (state) => ({
        cart: state.cart,
        wishlist: state.wishlist,
        orders: state.orders,
        profile: state.profile,
      }),
    }
  )
);
