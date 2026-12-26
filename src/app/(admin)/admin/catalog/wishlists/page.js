"use client";

import { Settings, Download, HelpCircle, User, ArrowDownToLine } from "lucide-react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import TableToolbar from "@/components/common/TableToolbar";
import DataTable from "@/components/common/DataTable";
import Pagination from "@/components/common/Pagination";
import ProductCell from "@/components/common/ProductCell";
import StatusBadge from "@/components/common/StatusBadge";
import { useTableState } from "@/hooks/useTableState";
import { useWishlist, useWishlistStats } from "@/hooks/useWishlist";
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  exportToCsv,
} from "@/lib/formatters";

const FILTER_OPTIONS = [
  {
    key: "status",
    label: "Stock Status",
    options: [
      { label: "In Stock", value: "IN-STOCK" },
      { label: "Low Stock", value: "LOW-STOCK" },
      { label: "Out of Stock", value: "OUT-OF-STOCK" },
    ],
  },
];

const SORT_OPTIONS = [
  { label: "Most wishlisted", value: "wishlisted_desc" },
  { label: "Least wishlisted", value: "wishlisted_asc" },
  { label: "Highest conversion", value: "conversion_desc" },
  { label: "Fastest avg. time", value: "avg_time_asc" },
];

export default function WishlistsPage() {
  const table = useTableState({ limit: 10 });
  const { data: listRes, isLoading, isError, error, refetch } = useWishlist(
    table.queryParams
  );
  const { data: statsRes, isLoading: statsLoading } = useWishlistStats();

  const rows = listRes?.data ?? [];
  const meta = listRes?.meta ?? { total: 0, page: 1, limit: 10 };
  const stats = statsRes?.data ?? {};

  const handleExportCsv = () => {
    if (rows.length === 0) {
      toast.error("No rows available to export.");
      return;
    }
    exportToCsv("wishlist-report.csv", rows, [
      { label: "Product", key: "name" },
      { label: "Details", key: "subtitle" },
      { label: "Wishlisted By", key: "wishlistedBy" },
      { label: "Add to Cart Count", key: "addToCartCount" },
      { label: "Add to Cart %", key: "addToCartPercent" },
      { label: "Converted Rate %", key: "convertedRate" },
      { label: "Avg. Time (days)", key: "avgTimeDays" },
      { label: "Status", key: "status" },
    ]);
    toast.success("Wishlist CSV exported.");
  };

  const handleRowDownload = (row) => {
    exportToCsv(`${row.id}-wishlist.csv`, [row], [
      { label: "Product", key: "name" },
      { label: "Wishlisted By", key: "wishlistedBy" },
      { label: "Add to Cart", key: "addToCartCount" },
      { label: "Converted Rate %", key: "convertedRate" },
      { label: "Avg. Time (days)", key: "avgTimeDays" },
      { label: "Status", key: "status" },
    ]);
    toast.success(`Downloaded report for ${row.name}`);
  };

  const columns = [
    {
      key: "product",
      header: "Products",
      width: "30%",
      render: (row) => (
        <ProductCell image={row.image} title={row.name} subtitle={row.subtitle} />
      ),
    },
    {
      key: "wishlistedBy",
      header: "Wishlisted by",
      tooltip: "Total unique customers who added this product to their wishlist",
      render: (row) => (
        <div className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
          <User className="h-4 w-4 text-muted-foreground" />
          <span>{formatNumber(row.wishlistedBy)}</span>
        </div>
      ),
    },
    {
      key: "addToCart",
      header: "Add to cart",
      tooltip: "Users who moved this item from wishlist to cart",
      render: (row) => (
        <div className="text-sm">
          <span className="font-medium text-foreground">
            {formatNumber(row.addToCartCount)}
          </span>{" "}
          <span className="text-xs text-muted-foreground">
            ({row.addToCartPercent}%)
          </span>
        </div>
      ),
    },
    {
      key: "convertedRate",
      header: "Converted rate",
      tooltip: "Percentage of wishlisted items purchased",
      render: (row) => (
        <span className="text-sm font-medium text-foreground">
          {formatPercent(row.convertedRate, 1)}
        </span>
      ),
    },
    {
      key: "avgTimeDays",
      header: "Avg. time",
      tooltip: "Average days between wishlisting and purchase",
      render: (row) => (
        <span className="text-sm text-muted-foreground">
          {row.avgTimeDays} days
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
        <button
          type="button"
          onClick={() => handleRowDownload(row)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
          aria-label={`Download report for ${row.name}`}
          title="Download product wishlist report"
        >
          <ArrowDownToLine className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Wishlist"
        actions={[
          {
            label: "Settings",
            icon: Settings,
            onClick: () => toast.info("Wishlist settings opened."),
          },
          {
            label: "Export",
            icon: Download,
            onClick: handleExportCsv,
          },
          {
            label: "Help",
            icon: HelpCircle,
            onClick: () => toast.info("Showing Wishlist analytics guide."),
          },
        ]}
      />

      <StatCardGrid>
        <StatCard
          label="Products wishlisted"
          value={formatNumber(stats.productsWishlisted ?? 778)}
          tooltip="Total number of unique products currently saved in customer wishlists"
          isLoading={statsLoading}
        />
        <StatCard
          label="Total wishlist users"
          value={formatNumber(stats.totalWishlistUsers ?? 1512)}
          tooltip="Unique registered and guest shoppers with active wishlists"
          isLoading={statsLoading}
        />
        <StatCard
          label="Total conversion rate"
          value={formatPercent(stats.conversionRate ?? 14.55, 2)}
          tooltip="Share of wishlisted products that resulted in a completed order"
          isLoading={statsLoading}
        />
        <StatCard
          label="Revenue generated"
          value={formatCurrency(stats.revenueGenerated ?? 104815)}
          tooltip="Total revenue attributed to wishlist-to-order conversions"
          isLoading={statsLoading}
        />
      </StatCardGrid>

      <div className="rounded-lg border border-border bg-card shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)] overflow-hidden">
        <TableToolbar
          search={table.search}
          onSearchChange={table.setSearch}
          searchPlaceholder="Search wishlisted products..."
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
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <ProductCell
                  image={row.image}
                  title={row.name}
                  subtitle={row.subtitle}
                />
                <StatusBadge status={row.status} />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-md bg-page p-2">
                  <span className="text-muted-foreground block">Wishlisted by</span>
                  <span className="font-semibold text-foreground">
                    {formatNumber(row.wishlistedBy)}
                  </span>
                </div>
                <div className="rounded-md bg-page p-2">
                  <span className="text-muted-foreground block">Add to cart</span>
                  <span className="font-semibold text-foreground">
                    {row.addToCartCount} ({row.addToCartPercent}%)
                  </span>
                </div>
                <div className="rounded-md bg-page p-2">
                  <span className="text-muted-foreground block">Converted rate</span>
                  <span className="font-semibold text-foreground">
                    {formatPercent(row.convertedRate, 1)}
                  </span>
                </div>
                <div className="rounded-md bg-page p-2">
                  <span className="text-muted-foreground block">Avg. time</span>
                  <span className="font-semibold text-foreground">
                    {row.avgTimeDays} days
                  </span>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => handleRowDownload(row)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1.5 text-xs font-medium text-primary"
                >
                  <ArrowDownToLine className="h-3.5 w-3.5" />
                  Download
                </button>
              </div>
            </div>
          )}
        />

        <Pagination
          page={meta.page}
          limit={meta.limit}
          total={meta.total}
          onPageChange={table.setPage}
          onLimitChange={table.setLimit}
          limitLabel="Products per page"
        />
      </div>
    </PageShell>
  );
}
