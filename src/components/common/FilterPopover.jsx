"use client";

import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * FilterPopover renders a button that opens a popover with filter selects.
 * filterOptions: [{ key, label, options: [{ label, value }] }]
 */
export default function FilterPopover({
  filters = {},
  filterOptions = [],
  onFilterChange,
  onReset,
}) {
  if (!filterOptions || filterOptions.length === 0) return null;

  const activeCount = Object.keys(filters).filter(
    (k) => filters[k] !== undefined && filters[k] !== "" && filters[k] !== "all"
  ).length;

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="h-10 gap-2 border-border bg-background text-sm font-medium"
          />
        }
      >
        <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
        <span>Filter</span>
        {activeCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[0.6875rem] font-semibold text-primary-foreground">
            {activeCount}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-foreground">Filters</h4>
          {activeCount > 0 && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-medium text-primary hover:underline"
            >
              Reset all
            </button>
          )}
        </div>

        <div className="space-y-3">
          {filterOptions.map((group) => (
            <div key={group.key} className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                {group.label}
              </label>
              <Select
                value={filters[group.key] || "all"}
                onValueChange={(val) => onFilterChange(group.key, val)}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder={`All ${group.label}`} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {group.options.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
