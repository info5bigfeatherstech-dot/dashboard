"use client";

import { Button } from "@/components/ui/button";

/**
 * Reusable page header with title on the left and optional action links/buttons on the right.
 */
export default function PageHeader({ title, subtitle, actions = [], children }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
      <div>
        <h1 className="text-2xl sm:text-[26px] font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        )}
      </div>

      {(actions.length > 0 || children) && (
        <div className="flex flex-wrap items-center gap-2">
          {actions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Button
                key={action.label || index}
                variant={action.variant || "ghost"}
                size={action.size || "sm"}
                onClick={action.onClick}
                disabled={action.disabled}
                className={
                  action.variant === "default"
                    ? "h-9 gap-1.5"
                    : "h-9 gap-1.5 text-muted-foreground hover:text-foreground"
                }
              >
                {Icon && <Icon className="h-4 w-4" />}
                <span>{action.label}</span>
              </Button>
            );
          })}
          {children}
        </div>
      )}
    </div>
  );
}
