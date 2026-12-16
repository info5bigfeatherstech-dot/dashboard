"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, LogOut, Menu } from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import MobileSidebar from "@/components/layout/MobileSidebar";
import { useSidebarStore } from "@/store/useSidebarStore";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function AdminLayout({ children }) {
  const router = useRouter();
  const isCollapsed = useSidebarStore((s) => s.isCollapsed);
  const setMobileOpen = useSidebarStore((s) => s.setMobileOpen);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    if (hasHydrated && !isAuthenticated) {
      router.replace("/admin/login");
    }
  }, [hasHydrated, isAuthenticated, router]);

  const handleLogout = () => {
    logout();
    toast.success("Signed out of Admin");
    router.replace("/admin/login");
  };

  const showGuardOverlay = !hasHydrated || !isAuthenticated;

  return (
    <div className="min-h-screen bg-page flex relative">
      {showGuardOverlay && (
        <div className="fixed inset-0 z-50 bg-page flex items-center justify-center">
          <div className="text-xs text-muted-foreground">
            Checking admin session...
          </div>
        </div>
      )}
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
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-background px-4 sm:px-6 lg:justify-between">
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
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/verve-logo.jpg"
                  alt="Verve & Co."
                  className="h-full w-full object-contain scale-[1.8] mix-blend-multiply"
                />
              </div>
              <span className="text-sm font-bold tracking-tight text-foreground">
                Verve &amp; Co.
              </span>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-page px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted transition-colors"
            >
              View Live Storefront
              <ExternalLink className="h-3 w-3 text-muted-foreground" />
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="lg:hidden inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Storefront
              <ExternalLink className="h-3 w-3" />
            </Link>
            <span className="hidden sm:inline-block text-xs text-muted-foreground">
              {user?.email || "Demo Store"}
            </span>
            <Avatar className="h-8 w-8 border border-border">
              <AvatarFallback className="bg-primary-soft text-primary text-xs font-semibold">
                {user?.name?.slice(0, 2).toUpperCase() || "AD"}
              </AvatarFallback>
            </Avatar>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-destructive"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 min-w-0">
          <Suspense fallback={null}>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}
