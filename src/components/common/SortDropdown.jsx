"use client";

import { ArrowUpDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function SortDropdown({
  value = "",
  options = [],
  onChange,
}) {
  if (!options || options.length === 0) return null;

  const activeLabel = options.find((o) => o.value === value)?.label;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="h-10 gap-2 border-border bg-background text-sm font-medium"
          />
        }
      >
        <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
        <span>{activeLabel ? `Sort: ${activeLabel}` : "Sort"}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {options.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => onChange(option.value)}
            className="flex items-center justify-between text-sm cursor-pointer"
          >
            <span>{option.label}</span>
            {value === option.value && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
