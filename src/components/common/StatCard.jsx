"use client";

import { Info } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";

export default function StatCard({ label, value, tooltip, icon: Icon, isLoading }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5 shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-sm font-medium text-muted-foreground truncate">
            {label}
          </span>
          {tooltip && (
            <Tooltip>
              <TooltipTrigger
                className="text-muted-foreground/80 hover:text-foreground transition-colors shrink-0 inline-flex items-center"
                aria-label={`Info about ${label}`}
              >
                <Info className="h-3.5 w-3.5" />
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[220px] text-xs">
                {tooltip}
              </TooltipContent>
            </Tooltip>
          )}
        </div>
        {Icon && (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      <div className="mt-2.5">
        {isLoading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <p className="text-2xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

export function StatCardGrid({ children }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-6">
      {children}
    </div>
  );
}
