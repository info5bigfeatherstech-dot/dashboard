"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  AUTH_CONTEXT_ADMIN,
  USE_MOCK,
  clearAccessToken,
  enqueueTokenRefresh,
  setAccessToken,
} from "@/services/api";

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      _hasHydrated: false,

      setHasHydrated: (state) => set({ _hasHydrated: state }),

      login: ({ user, accessToken, token }) => {
        const resolvedToken = accessToken || token || null;
        if (resolvedToken) setAccessToken(AUTH_CONTEXT_ADMIN, resolvedToken);
        set({
          user,
          token: resolvedToken,
          isAuthenticated: Boolean(user),
        });
      },

      setUser: (user) =>
        set((state) => ({
          user,
          isAuthenticated: Boolean(user || state.token),
        })),

      logout: () => {
        clearAccessToken(AUTH_CONTEXT_ADMIN);
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: "digital-showroom-admin-auth",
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
          enqueueTokenRefresh(AUTH_CONTEXT_ADMIN).catch(() => {
            // 401/expired refresh cookie dispatches auth:logout:admin
          });
        }
      },
    }
  )
);

if (typeof window !== "undefined") {
  window.addEventListener("auth:logout:admin", () => {
    useAuthStore.getState().logout();
  });
}
