"use client";

import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import { useEcommerceOverview } from "@/hooks/useModules";
import { formatNumber } from "@/lib/formatters";

export default function EcommercePage() {
  const { data: res, isLoading, isError, error, refetch } = useEcommerceOverview();
  const stats = res?.data?.stats ?? [];
  const channels = res?.data?.channels ?? [];

  const columns = [
    { key: "name", header: "Sales Channel", render: (r) => <span className="font-semibold">{r.name}</span> },
    { key: "domain", header: "Handle / Domain", accessor: "domain" },
    { key: "orders", header: "Orders (30d)", render: (r) => formatNumber(r.orders) },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <PageShell>
      <PageHeader title="eCommerce" subtitle="Manage online sales channels and checkout settings" />

      <StatCardGrid>
        {(isLoading ? Array.from({ length: 4 }) : stats).map((stat, idx) => (
          <StatCard
            key={stat?.label || idx}
            label={stat?.label || "Loading"}
            value={stat ? stat.value : "—"}
            tooltip={stat?.tooltip}
            isLoading={isLoading}
          />
        ))}
      </StatCardGrid>

      <div className="rounded-lg border border-border bg-card shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)] overflow-hidden">
        <div className="border-b border-border px-4 py-3.5">
          <h2 className="text-sm font-semibold text-foreground">Connected Channels</h2>
        </div>
        <DataTable
          columns={columns}
          data={channels}
          isLoading={isLoading}
          isError={isError}
          error={error}
          onRetry={refetch}
        />
      </div>
    </PageShell>
  );
}
