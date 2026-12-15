"use client";

import { PanelLeftClose, PanelLeftOpen, Wallet, Store } from "lucide-react";
import { NAVIGATION_ITEMS } from "@/config/navigation";
import { useSidebarStore } from "@/store/useSidebarStore";
import SidebarItem from "@/components/layout/SidebarItem";
import { cn } from "@/lib/utils";

export function SidebarContent({
  isCollapsed = false,
  onNavigate,
  showCollapseButton = true,
}) {
  const toggleCollapsed = useSidebarStore((s) => s.toggleCollapsed);

  return (
    <div className="relative flex h-full flex-col bg-sidebar">
      {/* Brand Header */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center px-4",
          isCollapsed ? "justify-center px-2" : "justify-between",
        )}
      >
        {!isCollapsed && (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Store className="h-4 w-4" />
            </div>
            <div className="leading-tight truncate">
              <span className="block text-[11px] font-medium lowercase tracking-wide text-foreground">
                digital
              </span>
              <span className="block text-sm font-bold tracking-tight text-foreground">
                SHOWROOM
              </span>
            </div>
          </div>
        )}

        {isCollapsed && (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Store className="h-4 w-4" />
          </div>
        )}
      </div>

      {showCollapseButton && (
        <button
          type="button"
          onClick={toggleCollapsed}
          className="hidden lg:flex absolute -right-3.5 top-12 z-40 h-7 w-7 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-xs hover:text-foreground transition-colors"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? (
            <PanelLeftOpen className="h-3.5 w-3.5" />
          ) : (
            <PanelLeftClose className="h-3.5 w-3.5" />
          )}
        </button>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAVIGATION_ITEMS.map((item) => (
          <SidebarItem
            key={item.id}
            item={item}
            isCollapsed={isCollapsed}
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      {/* Bottom Credits Card */}
      <div className="shrink-0 border-t border-sidebar-border p-3">
        {isCollapsed ? (
          <div
            className="flex h-10 w-10 mx-auto items-center justify-center rounded-lg border border-border bg-page text-foreground"
            title="Credits: ₹0"
          >
            <Wallet className="h-4 w-4 text-primary" />
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-lg border border-border bg-page px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary-soft text-primary">
                <Wallet className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">DotPe credits</p>
                <p className="text-sm font-semibold text-foreground">₹0</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Sidebar() {
  const isCollapsed = useSidebarStore((s) => s.isCollapsed);

  return (
    <aside
      className={cn(
        "hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-150 ease-out",
        isCollapsed ? "lg:w-[68px]" : "lg:w-64",
      )}
    >
      <SidebarContent isCollapsed={isCollapsed} />
    </aside>
  );
}
