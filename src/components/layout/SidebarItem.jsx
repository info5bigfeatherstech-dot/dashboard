"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function SidebarItem({ item, isCollapsed, onNavigate }) {
  const pathname = usePathname();
  const Icon = item.icon;
  const hasChildren = Array.isArray(item.children) && item.children.length > 0;

  const isChildActive = hasChildren
    ? item.children.some(
        (child) =>
          pathname === child.href || pathname.startsWith(`${child.href}/`)
      )
    : false;

  const isSelfActive = item.href
    ? pathname === item.href || pathname.startsWith(`${item.href}/`)
    : false;

  const [manualOpen, setManualOpen] = useState(null);
  const isOpen = manualOpen !== null ? manualOpen : isChildActive;

  if (hasChildren) {
    if (isCollapsed) {
      return (
        <Tooltip>
          <TooltipTrigger
            render={
              <Link
                href={item.children[0].href}
                onClick={onNavigate}
                className={cn(
                  "flex h-10 w-10 mx-auto items-center justify-center rounded-lg transition-colors",
                  isChildActive
                    ? "bg-primary-soft text-primary"
                    : "text-sidebar-foreground hover:bg-muted"
                )}
                aria-label={item.label}
              />
            }
          >
            <Icon className="h-[1.125rem] w-[1.125rem] shrink-0" />
          </TooltipTrigger>
          <TooltipContent side="right" className="text-xs">
            {item.label}
          </TooltipContent>
        </Tooltip>
      );
    }

    return (
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => setManualOpen((prev) => !(prev !== null ? prev : isChildActive))}
          className={cn(
            "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors min-h-[40px]",
            isChildActive
              ? "text-primary bg-primary-soft/50"
              : "text-sidebar-foreground hover:bg-muted"
          )}
        >
          <span className="flex items-center gap-3">
            <Icon className="h-[1.125rem] w-[1.125rem] shrink-0" />
            <span>{item.label}</span>
          </span>
          {isOpen ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
        </button>

        {isOpen && (
          <div className="ml-5 border-l border-border pl-3 space-y-0.5">
            {item.children.map((child) => {
              const active =
                pathname === child.href ||
                pathname.startsWith(`${child.href}/`);
              return (
                <Link
                  key={child.id}
                  href={child.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors min-h-[38px]",
                    active
                      ? "bg-primary-soft text-primary font-medium"
                      : "text-sidebar-foreground hover:bg-muted"
                  )}
                >
                  <span>{child.label}</span>
                  {child.badge && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[0.625rem] font-semibold leading-none text-primary-foreground">
                      {child.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (isCollapsed) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={
            <Link
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex h-10 w-10 mx-auto items-center justify-center rounded-lg transition-colors",
                isSelfActive
                  ? "bg-primary-soft text-primary"
                  : "text-sidebar-foreground hover:bg-muted"
              )}
              aria-label={item.label}
            />
          }
        >
          <Icon className="h-[1.125rem] w-[1.125rem] shrink-0" />
        </TooltipTrigger>
        <TooltipContent side="right" className="text-xs">
          {item.label}
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors min-h-[40px]",
        isSelfActive
          ? "bg-primary-soft text-primary"
          : "text-sidebar-foreground hover:bg-muted"
      )}
    >
      <Icon className="h-[1.125rem] w-[1.125rem] shrink-0" />
      <span>{item.label}</span>
    </Link>
  );
}
