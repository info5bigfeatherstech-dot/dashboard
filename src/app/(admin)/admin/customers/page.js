"use client";

import { Download } from "lucide-react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import TableToolbar from "@/components/common/TableToolbar";
import DataTable from "@/components/common/DataTable";
import Pagination from "@/components/common/Pagination";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTableState } from "@/hooks/useTableState";
import { useCustomers, useCustomerStats } from "@/hooks/useCustomers";
import {
  formatCurrency,
  formatDate,
  formatNumber,
  exportToCsv,
} from "@/lib/formatters";

const SORT_OPTIONS = [
  { label: "Highest spent", value: "spent_desc" },
  { label: "Most orders", value: "orders_desc" },
  { label: "Name (A–Z)", value: "name_asc" },
];

export default function CustomersPage() {
  const table = useTableState({ limit: 10 });
  const { data: listRes, isLoading, isError, error, refetch } = useCustomers(
    table.queryParams
  );
  const { data: statsRes, isLoading: statsLoading } = useCustomerStats();

  const rows = listRes?.data ?? [];
  const meta = listRes?.meta ?? { total: 0, page: 1, limit: 10 };
  const stats = statsRes?.data ?? {};

  const getInitials = (name) =>
    String(name || "C")
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const columns = [
    {
      key: "name",
      header: "Customer",
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9 border border-border">
            <AvatarFallback className="bg-primary-soft text-primary text-xs font-semibold">
              {getInitials(row.name)}
            </AvatarFallback>
          </Avatar>
          <span className="font-semibold text-foreground">{row.name}</span>
        </div>
      ),
    },
    { key: "email", header: "Email", accessor: "email" },
    { key: "phone", header: "Phone", accessor: "phone" },
    {
      key: "ordersCount",
      header: "Orders",
      render: (row) => (
        <span className="font-medium">{formatNumber(row.ordersCount)}</span>
      ),
    },
    {
      key: "totalSpent",
      header: "Total spent",
      render: (row) => (
        <span className="font-semibold">{formatCurrency(row.totalSpent)}</span>
      ),
    },
    {
      key: "joinedAt",
      header: "Joined",
      render: (row) => (
        <span className="text-muted-foreground whitespace-nowrap">
          {formatDate(row.joinedAt)}
        </span>
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Customers"
        actions={[
          {
            label: "Export",
            icon: Download,
            onClick: () => {
              exportToCsv("customers.csv", rows, [
                { label: "Name", key: "name" },
                { label: "Email", key: "email" },
                { label: "Phone", key: "phone" },
                { label: "Orders", key: "ordersCount" },
                { label: "Total Spent", key: "totalSpent" },
                { label: "Joined", key: "joinedAt" },
              ]);
              toast.success("Customers exported.");
            },
          },
        ]}
      />

      <StatCardGrid>
        <StatCard
          label="Total customers"
          value={formatNumber(stats.totalCustomers ?? 3420)}
          tooltip="Total registered and guest buyers"
          isLoading={statsLoading}
        />
        <StatCard
          label="Repeat customers"
          value={formatNumber(stats.repeatCustomers ?? 1185)}
          tooltip="Customers with 2 or more completed orders"
          isLoading={statsLoading}
        />
        <StatCard
          label="New this month"
          value={formatNumber(stats.newThisMonth ?? 248)}
          tooltip="Customers who placed their first order this month"
          isLoading={statsLoading}
        />
        <StatCard
          label="Avg. lifetime value"
          value={formatCurrency(stats.avgLifetimeValue ?? 7840)}
          tooltip="Average revenue generated per customer"
          isLoading={statsLoading}
        />
      </StatCardGrid>

      <div className="rounded-lg border border-border bg-card shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)] overflow-hidden">
        <TableToolbar
          search={table.search}
          onSearchChange={table.setSearch}
          searchPlaceholder="Search name, email, or phone..."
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
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">{row.name}</span>
                <span className="text-sm font-semibold text-foreground">
                  {formatCurrency(row.totalSpent)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {row.email} • {row.phone}
              </p>
              <p className="text-xs text-muted-foreground">
                {row.ordersCount} orders • Joined {formatDate(row.joinedAt)}
              </p>
            </div>
          )}
        />

        <Pagination
          page={meta.page}
          limit={meta.limit}
          total={meta.total}
          onPageChange={table.setPage}
          onLimitChange={table.setLimit}
          limitLabel="Customers per page"
        />
      </div>
    </PageShell>
  );
}
