"use client";

import { useState } from "react";
import { Download, Eye, MapPin, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import TableToolbar from "@/components/common/TableToolbar";
import DataTable from "@/components/common/DataTable";
import Pagination from "@/components/common/Pagination";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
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
  const table = useTableState({ limit: 10 });
  const { data: homeRes, isLoading: statsLoading } = useHomeOverview();
  const {
    data: ordersRes,
    isLoading,
    isError,
    error,
    refetch,
  } = useOrders(table.queryParams);

  const [selectedOrder, setSelectedOrder] = useState(null);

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
            setSelectedOrder(row);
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

      <div className="rounded-lg border border-border bg-card shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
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
          onRowClick={(row) => setSelectedOrder(row)}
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

      {/* Order Detail Sheet */}
      <Sheet
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <SheetContent className="sm:max-w-lg overflow-y-auto p-6">
          {selectedOrder && (
            <>
              <SheetHeader className="p-0">
                <SheetTitle className="flex items-center gap-2.5">
                  <span>{selectedOrder.id}</span>
                  <StatusBadge status={selectedOrder.fulfillmentStatus} />
                </SheetTitle>
                <SheetDescription>
                  Placed on {formatDate(selectedOrder.date)} by{" "}
                  {selectedOrder.customerName}
                </SheetDescription>
              </SheetHeader>

              <div className="mt-6 space-y-6">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Items ({selectedOrder.items?.length ?? selectedOrder.itemsCount})
                  </h4>
                  <div className="rounded-lg border border-border divide-y divide-border">
                    {(selectedOrder.items || []).map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between px-3 py-2.5 text-sm"
                      >
                        <div>
                          <p className="font-medium text-foreground">{item.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Qty: {item.qty}
                          </p>
                        </div>
                        <span className="font-semibold">
                          {formatCurrency(item.price * item.qty)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm font-semibold">
                    <span>Order Total</span>
                    <span>{formatCurrency(selectedOrder.total)}</span>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Shipping Address
                  </h4>
                  <div className="flex items-start gap-2 rounded-lg border border-border bg-page p-3 text-sm text-foreground">
                    <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                    <span>{selectedOrder.address}</span>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                    Timeline
                  </h4>
                  <div className="space-y-3">
                    {(selectedOrder.timeline || []).map((step, i) => (
                      <div key={i} className="flex items-start gap-3">
                        {step.done ? (
                          <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" />
                        ) : (
                          <Clock className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {step.label}
                          </p>
                          <p className="text-xs text-muted-foreground">{step.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </PageShell>
  );
}
