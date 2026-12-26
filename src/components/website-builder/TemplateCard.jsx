"use client";

import { Check, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function TemplateCard({
  template,
  isActive,
  onSelect,
  onPreview,
  isActivating,
}) {
  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)] flex flex-col">
      {/* Visual Preview Placeholder */}
      <div
        className="relative h-44 p-4 flex flex-col justify-between border-b border-border"
        style={{ backgroundColor: template.previewColor }}
      >
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
          </div>
          {isActive && (
            <Badge className="bg-primary text-primary-foreground text-[0.6875rem] gap-1">
              <Check className="h-3 w-3" />
              Active
            </Badge>
          )}
        </div>

        <div className="space-y-2 rounded-md bg-white/90 p-3 shadow-xs">
          <div
            className="h-2.5 w-24 rounded-full"
            style={{ backgroundColor: template.accentColor }}
          />
          <div className="h-2 w-full rounded-full bg-gray-200" />
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            <div className="h-8 rounded bg-gray-100" />
            <div className="h-8 rounded bg-gray-100" />
            <div className="h-8 rounded bg-gray-100" />
          </div>
        </div>
      </div>

      {/* Info + Actions */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        <div>
          <span className="text-[0.6875rem] font-medium uppercase tracking-wider text-muted-foreground">
            {template.category}
          </span>
          <h3 className="text-base font-semibold text-foreground mt-0.5">
            {template.name}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            {template.description}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1 gap-1.5"
            onClick={() => onPreview(template)}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </Button>
          <Button
            type="button"
            size="sm"
            variant={isActive ? "secondary" : "default"}
            className="flex-1"
            disabled={isActive || isActivating}
            onClick={() => onSelect(template.id)}
          >
            {isActive ? "Active" : "Use this template"}
          </Button>
        </div>
      </div>
    </div>
  );
}
