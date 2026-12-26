"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useShopStore = create(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      wishlistItems: [],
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
          if (!product || (!product._id && !product.id)) return state;
          const pid = product._id || product.id;
          const existing = state.cart.find(
            (item) => item.id === pid || item.productId === pid
          );
          if (existing) {
            return {
              cart: state.cart.map((item) =>
                item.id === pid || item.productId === pid
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }
          const resolvedPrice = Number(
            product.price?.current ??
              product.price?.sale ??
              product.price?.base ??
              (typeof product.price === "number" ? product.price : undefined) ??
              product.variants?.[0]?.price?.current ??
              product.variants?.[0]?.price?.sale ??
              product.variants?.[0]?.price?.base ??
              0
          );
          return {
            cart: [
              ...state.cart,
              {
                id: pid,
                productId: pid,
                productSlug: product.slug || product.id,
                variantId:
                  product.variantId ||
                  product.variants?.[0]?._id ||
                  product.variants?.[0]?.id,
                name: product.name || product.title || "Product",
                subtitle: product.subtitle || "",
                price: Number.isFinite(resolvedPrice) ? resolvedPrice : 0,
                image:
                  product.image ||
                  product.variants?.[0]?.images?.[0]?.url ||
                  product.seo?.og_image ||
                  "",
                category:
                  typeof product.category === "object"
                    ? product.category?.name || ""
                    : product.category || "",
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
      setCart: (cart) => set({ cart: Array.isArray(cart) ? cart : [] }),

      toggleWishlist: (productOrId) =>
        set((state) => {
          const isObj = typeof productOrId === "object" && productOrId !== null;
          const id = isObj
            ? productOrId.slug || productOrId.id
            : productOrId;
          const exists = state.wishlist.includes(id);
          return {
            wishlist: exists
              ? state.wishlist.filter((x) => x !== id)
              : [...state.wishlist, id],
            wishlistItems: exists
              ? state.wishlistItems.filter((p) => (p.slug || p.id) !== id)
              : isObj
              ? [...state.wishlistItems, productOrId]
              : state.wishlistItems,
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
        wishlistItems: state.wishlistItems,
        orders: state.orders,
        profile: state.profile,
      }),
    }
  )
);
