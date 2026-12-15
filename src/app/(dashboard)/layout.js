"use client";

import { Suspense } from "react";
import { Menu, Store } from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import MobileSidebar from "@/components/layout/MobileSidebar";
import { useSidebarStore } from "@/store/useSidebarStore";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function DashboardLayout({ children }) {
  const isCollapsed = useSidebarStore((s) => s.isCollapsed);
  const setMobileOpen = useSidebarStore((s) => s.setMobileOpen);

  return (
    <div className="min-h-screen bg-page flex">
      <Suspense fallback={null}>
        <Sidebar />
        <MobileSidebar />
      </Suspense>

      <div
        className={cn(
          "flex-1 flex flex-col min-w-0 transition-[padding] duration-150 ease-out",
          isCollapsed ? "lg:pl-[68px]" : "lg:pl-64"
        )}
      >
        {/* Topbar (mobile hamburger + store quick indicator) */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-background px-4 sm:px-6 lg:justify-end">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-md text-foreground hover:bg-muted transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Store className="h-3.5 w-3.5" />
              </div>
              <span className="text-sm font-bold tracking-tight text-foreground">
                digital SHOWROOM
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-xs text-muted-foreground">
              Demo Store
            </span>
            <Avatar className="h-8 w-8 border border-border">
              <AvatarFallback className="bg-primary-soft text-primary text-xs font-semibold">
                DS
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="flex-1 min-w-0">
          <Suspense fallback={null}>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}
