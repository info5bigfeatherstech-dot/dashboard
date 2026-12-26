"use client";

import { Info } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import { cn } from "@/lib/utils";

/**
 * Generic DataTable driven by a columns config:
 * columns: [{ key, header, width?, tooltip?, align?, render?: (row) => ReactNode, accessor?: string }]
 */
export default function DataTable({
  columns = [],
  data = [],
  isLoading = false,
  isError = false,
  error,
  onRetry,
  emptyState,
  renderMobileCard,
  onRowClick,
  rowKey = "id",
}) {
  if (isError) {
    return (
      <ErrorState
        message={error?.message || "Failed to load records."}
        onRetry={onRetry}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="p-4 space-y-3">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-lg shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-1/4" />
            </div>
            <Skeleton className="h-4 w-16 hidden sm:block" />
            <Skeleton className="h-4 w-16 hidden md:block" />
            <Skeleton className="h-6 w-20 rounded-md" />
          </div>
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return emptyState || <EmptyState />;
  }

  return (
    <>
      {/* Mobile stacked cards (<768px) if renderMobileCard is provided */}
      {renderMobileCard && (
        <div className="divide-y divide-border md:hidden">
          {data.map((row, idx) => (
            <div
              key={row[rowKey] ?? idx}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn("p-4", onRowClick && "cursor-pointer hover:bg-muted/40")}
            >
              {renderMobileCard(row)}
            </div>
          ))}
        </div>
      )}

      {/* Desktop / Tablet table (or mobile horizontal scroll if no renderMobileCard) */}
      <div className={cn("w-full overflow-x-auto", renderMobileCard && "hidden md:block")}>
        <Table>
          <TableHeader>
            <TableRow className="bg-primary-soft/75 hover:bg-primary-soft/75 border-b border-border">
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  style={col.width ? { width: col.width } : undefined}
                  className={cn(
                    "h-11 px-4 text-[0.8125rem] font-medium text-muted-foreground whitespace-nowrap",
                    col.align === "right" && "text-right",
                    col.align === "center" && "text-center"
                  )}
                >
                  <div
                    className={cn(
                      "inline-flex items-center gap-1.5",
                      col.align === "right" && "justify-end w-full",
                      col.align === "center" && "justify-center w-full"
                    )}
                  >
                    <span>{col.header}</span>
                    {col.tooltip && (
                      <Tooltip>
                        <TooltipTrigger
                          className="text-muted-foreground/80 hover:text-foreground inline-flex items-center"
                          aria-label={`Info about ${col.header}`}
                        >
                          <Info className="h-3.5 w-3.5" />
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-[220px] text-xs">
                          {col.tooltip}
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {data.map((row, idx) => (
              <TableRow
                key={row[rowKey] ?? idx}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  "border-b border-border last:border-b-0 transition-colors hover:bg-muted/35",
                  onRowClick && "cursor-pointer"
                )}
              >
                {columns.map((col) => {
                  const content = col.render
                    ? col.render(row)
                    : row[col.accessor ?? col.key];

                  return (
                    <TableCell
                      key={col.key}
                      className={cn(
                        "px-4 py-3.5 text-sm text-foreground align-middle",
                        col.align === "right" && "text-right",
                        col.align === "center" && "text-center"
                      )}
                    >
                      {content}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
