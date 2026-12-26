"use client";

import { Suspense } from "react";
import ShopNavbar from "@/components/shop/ShopNavbar";
import ShopFooter from "@/components/shop/ShopFooter";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";

export default function ShopLayout({ children }) {
  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const hasHydrated = useWebsiteBuilderStore((s) => s._hasHydrated);

  return (
    <div
      className={`min-h-screen flex flex-col transition-opacity duration-150 ${
        hasHydrated ? "opacity-100" : "opacity-0"
      }`}
      style={{
        fontFamily: theme?.fontFamily || "Inter, sans-serif",
        backgroundColor: theme?.backgroundColor || "#FFFFFF",
      }}
    >
      <Suspense fallback={null}>
        <ShopNavbar />
      </Suspense>
      <main className="flex-1">
        <Suspense fallback={null}>{children}</Suspense>
      </main>
      <Suspense fallback={null}>
        <ShopFooter />
      </Suspense>
    </div>
  );
}
