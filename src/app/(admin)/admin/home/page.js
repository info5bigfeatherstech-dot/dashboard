"use client";

import { useRouter } from "next/navigation";
import { Download, Eye } from "lucide-react";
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
import { useHomeOverview } from "@/hooks/useModules";
import { useOrders } from "@/hooks/useOrders";
import {
  formatCurrency,
  formatDate,
  formatNumber,
  exportToCsv,
} from "@/lib/formatters";

const FILTER_OPTIONS = [
  {
    key: "paymentStatus",
    label: "Payment",
    options: [
      { label: "Paid", value: "PAID" },
      { label: "Unpaid", value: "UNPAID" },
    ],
  },
  {
    key: "fulfillmentStatus",
    label: "Fulfillment",
    options: [
      { label: "Delivered", value: "DELIVERED" },
      { label: "Shipped", value: "SHIPPED" },
      { label: "Pending", value: "PENDING" },
      { label: "Cancelled", value: "CANCELLED" },
    ],
  },
];

const SORT_OPTIONS = [
  { label: "Newest first", value: "date_desc" },
  { label: "Total: High to Low", value: "total_desc" },
  { label: "Total: Low to High", value: "total_asc" },
];

export default function HomePage() {
  const router = useRouter();
  const table = useTableState({ limit: 10 });
  const { data: homeRes, isLoading: statsLoading } = useHomeOverview();
  const {
    data: ordersRes,
    isLoading,
    isError,
    error,
    refetch,
  } = useOrders(table.queryParams);

  const stats = homeRes?.data?.stats ?? [];
  const rows = ordersRes?.data ?? [];
  const meta = ordersRes?.meta ?? { total: 0, page: 1, limit: 10 };

  const columns = [
    {
      key: "id",
      header: "Order ID",
      render: (row) => (
        <span className="font-semibold text-primary">{row.id}</span>
      ),
    },
    {
      key: "customerName",
      header: "Customer",
      render: (row) => (
        <div>
          <p className="font-medium text-foreground">{row.customerName}</p>
          <p className="text-xs text-muted-foreground">{row.customerEmail}</p>
        </div>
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
      key: "itemsCount",
      header: "Items",
      render: (row) => <span>{row.itemsCount} items</span>,
    },
    {
      key: "total",
      header: "Total",
      render: (row) => (
        <span className="font-semibold">{formatCurrency(row.total)}</span>
      ),
    },
    {
      key: "paymentStatus",
      header: "Payment",
      render: (row) => <StatusBadge status={row.paymentStatus} />,
    },
    {
      key: "fulfillmentStatus",
      header: "Fulfillment",
      render: (row) => <StatusBadge status={row.fulfillmentStatus} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (row) => (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-primary"
          onClick={(e) => {
            e.stopPropagation();
            router.push(`/admin/orders/${row.id}`);
          }}
          aria-label={`View order ${row.id}`}
        >
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Home"
        subtitle="Store performance snapshot and recent orders"
        actions={[
          {
            label: "Export",
            icon: Download,
            onClick: () => {
              exportToCsv("recent-orders.csv", rows, [
                { label: "Order ID", key: "id" },
                { label: "Customer", key: "customerName" },
                { label: "Date", key: "date" },
                { label: "Total", key: "total" },
                { label: "Payment", key: "paymentStatus" },
                { label: "Fulfillment", key: "fulfillmentStatus" },
              ]);
              toast.success("Recent orders exported.");
            },
          },
        ]}
      />

      <StatCardGrid>
        {(statsLoading ? Array.from({ length: 4 }) : stats).map((stat, idx) => (
          <StatCard
            key={stat?.label || idx}
            label={stat?.label || "Loading"}
            value={
              stat
                ? stat.isCurrency
                  ? formatCurrency(stat.value)
                  : typeof stat.value === "number"
                  ? formatNumber(stat.value)
                  : stat.value
                : "—"
            }
            tooltip={stat?.tooltip}
            isLoading={statsLoading}
          />
        ))}
      </StatCardGrid>

      <div className="rounded-lg border border-border bg-card shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)] overflow-hidden">
        <TableToolbar
          leftSlot={
            <h2 className="text-sm font-semibold text-foreground">
              Recent Orders
            </h2>
          }
          search={table.search}
          onSearchChange={table.setSearch}
          searchPlaceholder="Search order ID or customer..."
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
          onRowClick={(row) => router.push(`/admin/orders/${row.id}`)}
          renderMobileCard={(row) => (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-primary">
                  {row.id}
                </span>
                <StatusBadge status={row.fulfillmentStatus} />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">
                  {row.customerName}
                </span>
                <span className="font-semibold text-foreground">
                  {formatCurrency(row.total)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {formatDate(row.date)} • {row.itemsCount} items
                </span>
                <StatusBadge status={row.paymentStatus} />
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
          limitLabel="Orders per page"
        />
      </div>
    </PageShell>
  );
}
