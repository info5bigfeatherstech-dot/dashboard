"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCustomerAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      _hasHydrated: false,

      setHasHydrated: (state) => set({ _hasHydrated: state }),

      setAuth: ({ user, accessToken }) =>
        set({
          user,
          token: accessToken || null,
          isAuthenticated: Boolean(user),
        }),

      setUser: (user) =>
        set((state) => ({
          user,
          isAuthenticated: Boolean(user || state.token),
        })),

      clearAuth: () =>
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: "digiventurex-customer-auth",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

if (typeof window !== "undefined") {
  window.addEventListener("auth:logout:user", () => {
    useCustomerAuthStore.getState().clearAuth();
  });
}
