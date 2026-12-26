"use client";

import { Star, Check, EyeOff } from "lucide-react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import TableToolbar from "@/components/common/TableToolbar";
import DataTable from "@/components/common/DataTable";
import Pagination from "@/components/common/Pagination";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { useTableState } from "@/hooks/useTableState";
import {
  useReviews,
  useReviewStats,
  useUpdateReviewStatus,
} from "@/hooks/useReviews";
import { formatDate, formatNumber } from "@/lib/formatters";

const FILTER_OPTIONS = [
  {
    key: "status",
    label: "Status",
    options: [
      { label: "Published", value: "PUBLISHED" },
      { label: "Pending", value: "PENDING" },
      { label: "Hidden", value: "HIDDEN" },
      { label: "Flagged", value: "FLAGGED" },
    ],
  },
];

const SORT_OPTIONS = [
  { label: "Newest first", value: "date_desc" },
  { label: "Highest rating", value: "rating_desc" },
  { label: "Lowest rating", value: "rating_asc" },
];

function StarRating({ rating }) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${
            i < rating
              ? "fill-amber-400 text-amber-400"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

export default function ReviewsPage() {
  const table = useTableState({ limit: 10 });
  const { data: listRes, isLoading, isError, error, refetch } = useReviews(
    table.queryParams
  );
  const { data: statsRes, isLoading: statsLoading } = useReviewStats();
  const updateStatus = useUpdateReviewStatus();

  const rows = listRes?.data ?? [];
  const meta = listRes?.meta ?? { total: 0, page: 1, limit: 10 };
  const stats = statsRes?.data ?? {};

  const handleStatusChange = (id, status) => {
    updateStatus.mutate(
      { id, status },
      {
        onSuccess: () => toast.success(`Review marked as ${status.toLowerCase()}.`),
      }
    );
  };

  const columns = [
    {
      key: "productName",
      header: "Product",
      render: (row) => (
        <span className="font-semibold text-foreground">{row.productName}</span>
      ),
    },
    { key: "customerName", header: "Customer", accessor: "customerName" },
    {
      key: "rating",
      header: "Rating",
      render: (row) => <StarRating rating={row.rating} />,
    },
    {
      key: "comment",
      header: "Review",
      width: "30%",
      render: (row) => (
        <p className="max-w-xs truncate text-sm text-muted-foreground">
          {row.comment}
        </p>
      ),
    },
    {
      key: "date",
      header: "Date",
      render: (row) => (
        <span className="text-muted-foreground whitespace-nowrap">
          {formatDate(row.date)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1">
          {row.status !== "PUBLISHED" && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-success hover:bg-success-soft"
              onClick={() => handleStatusChange(row.id, "PUBLISHED")}
              title="Approve & publish"
              aria-label="Approve review"
            >
              <Check className="h-4 w-4" />
            </Button>
          )}
          {row.status !== "HIDDEN" && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => handleStatusChange(row.id, "HIDDEN")}
              title="Hide review"
              aria-label="Hide review"
            >
              <EyeOff className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader title="Customer Reviews" />

      <StatCardGrid>
        <StatCard
          label="Average rating"
          value={`${stats.averageRating ?? 4.6} / 5`}
          tooltip="Mean star rating across all published reviews"
          isLoading={statsLoading}
        />
        <StatCard
          label="Total reviews"
          value={formatNumber(stats.totalReviews ?? 412)}
          tooltip="Total customer reviews submitted"
          isLoading={statsLoading}
        />
        <StatCard
          label="Pending"
          value={formatNumber(stats.pendingReviews ?? 18)}
          tooltip="Reviews awaiting moderation approval"
          isLoading={statsLoading}
        />
        <StatCard
          label="Flagged"
          value={formatNumber(stats.flaggedReviews ?? 4)}
          tooltip="Reviews flagged for quality or policy check"
          isLoading={statsLoading}
        />
      </StatCardGrid>

      <div className="rounded-lg border border-border bg-card shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)] overflow-hidden">
        <TableToolbar
          search={table.search}
          onSearchChange={table.setSearch}
          searchPlaceholder="Search product, customer, or review..."
          filters={table.filters}
          filterOptions={FILTER_OPTIONS}
          onFilterChange={table.setFilter}
          onResetFilters={table.resetFilters}
          sort={table.sort}
          sortOptions={SORT_OPTIONS}
          onSortChange={table.setSort}
        />

        <DataTable
          columns={columns}
          data={rows}
          isLoading={isLoading}
          isError={isError}
          error={error}
          onRetry={refetch}
          renderMobileCard={(row) => (
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {row.productName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {row.customerName} • {formatDate(row.date)}
                  </p>
                </div>
                <StatusBadge status={row.status} />
              </div>
              <StarRating rating={row.rating} />
              <p className="text-xs text-muted-foreground">{row.comment}</p>
            </div>
          )}
        />

        <Pagination
          page={meta.page}
          limit={meta.limit}
          total={meta.total}
          onPageChange={table.setPage}
          onLimitChange={table.setLimit}
          limitLabel="Reviews per page"
        />
      </div>
    </PageShell>
  );
}
