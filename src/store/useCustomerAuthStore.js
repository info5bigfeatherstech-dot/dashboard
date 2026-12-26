"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  AUTH_CONTEXT_USER,
  USE_MOCK,
  clearAccessToken,
  enqueueTokenRefresh,
  setAccessToken,
} from "@/services/api";

export const useCustomerAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      _hasHydrated: false,

      setHasHydrated: (state) => set({ _hasHydrated: state }),

      setAuth: ({ user, accessToken }) => {
        if (accessToken) setAccessToken(AUTH_CONTEXT_USER, accessToken);
        set({
          user,
          token: accessToken || null,
          isAuthenticated: Boolean(user),
        });
      },

      setUser: (user) =>
        set((state) => ({
          user,
          isAuthenticated: Boolean(user || state.token),
        })),

      clearAuth: () => {
        clearAccessToken(AUTH_CONTEXT_USER);
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: "digiventurex-customer-auth",
      // Never persist accessToken to localStorage; restore via HTTP-only refresh cookie on reload
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
        if (
          typeof window !== "undefined" &&
          !USE_MOCK &&
          state?.isAuthenticated
        ) {
          enqueueTokenRefresh(AUTH_CONTEXT_USER).catch(() => {
            // 401/expired refresh cookie dispatches auth:logout:user
          });
        }
      },
    }
  )
);

if (typeof window !== "undefined") {
  window.addEventListener("auth:logout:user", () => {
    useCustomerAuthStore.getState().clearAuth();
  });
}
