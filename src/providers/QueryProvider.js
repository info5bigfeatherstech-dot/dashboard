"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "react-hot-toast";

export default function QueryProvider({ children }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            gcTime: 10 * 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={200}>
        {children}
        <Toaster
          position="top-center"
          containerStyle={{ zIndex: 2147483647 }}
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: "0.75rem",
              background: "#0B245B",
              color: "#FFFFFF",
              fontSize: "0.8125rem",
              fontWeight: 500,
              padding: "0.625rem 1rem",
              boxShadow:
                "0 0.625rem 1.5625rem -0.3125rem rgba(11, 36, 91, 0.25), 0 0.25rem 0.625rem -0.125rem rgba(0, 0, 0, 0.1)",
            },
            success: {
              style: {
                background: "#FFFFFF",
                color: "#0F172A",
                border: "0.0625rem solid #E2E8F0",
              },
              iconTheme: {
                primary: "#16A34A",
                secondary: "#FFFFFF",
              },
            },
            error: {
              style: {
                background: "#FFFFFF",
                color: "#991B1B",
                border: "0.0625rem solid #FECACA",
              },
              iconTheme: {
                primary: "#DC2626",
                secondary: "#FFFFFF",
              },
            },
          }}
        />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
