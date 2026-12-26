"use client";

import { cn } from "@/lib/utils";

const STATUS_VARIANTS = {
  // Neutral / Gray soft
  "IN-STOCK": "bg-secondary text-foreground border-border",
  DRAFT: "bg-secondary text-muted-foreground border-border",
  ARCHIVED: "bg-secondary text-muted-foreground border-border",
  HIDDEN: "bg-secondary text-muted-foreground border-border",

  // Success / Green soft
  ACTIVE: "bg-success-soft text-success border-transparent",
  PUBLISHED: "bg-success-soft text-success border-transparent",
  DELIVERED: "bg-success-soft text-success border-transparent",
  PAID: "bg-success-soft text-success border-transparent",
  APPROVED: "bg-success-soft text-success border-transparent",
  CONFIRMED: "bg-primary-soft text-primary border-transparent",

  // Warning / Amber soft
  PENDING: "bg-warning-soft text-warning border-transparent",
  PROCESSING: "bg-warning-soft text-warning border-transparent",
  "LOW-STOCK": "bg-warning-soft text-warning border-transparent",
  SHIPPED: "bg-primary-soft text-primary border-transparent",

  // Danger / Red soft
  "OUT-OF-STOCK": "bg-danger-soft text-danger border-transparent",
  FLAGGED: "bg-danger-soft text-danger border-transparent",
  CANCELLED: "bg-danger-soft text-danger border-transparent",
  UNPAID: "bg-danger-soft text-danger border-transparent",
  FAILED: "bg-danger-soft text-danger border-transparent",
};

export default function StatusBadge({ status, className }) {
  const key = String(status || "").toUpperCase().replace(/\s+/g, "-");
  const variantClass =
    STATUS_VARIANTS[key] || "bg-secondary text-foreground border-border";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wide whitespace-nowrap",
        variantClass,
        className
      )}
    >
      {status}
    </span>
  );
}
