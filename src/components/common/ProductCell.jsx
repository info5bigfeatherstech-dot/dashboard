"use client";

import { Package } from "lucide-react";

export default function ProductCell({ image, title, subtitle }) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-muted flex items-center justify-center">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <Package className="h-5 w-5 text-muted-foreground" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">{title}</p>
        {subtitle && (
          <p className="truncate text-xs text-muted-foreground mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
