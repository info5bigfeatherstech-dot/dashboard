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

      login: ({ user, token }) => {
        if (token) setAccessToken(AUTH_CONTEXT_ADMIN, token);
        set({
          user,
          token,
          isAuthenticated: true,
        });
      },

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
