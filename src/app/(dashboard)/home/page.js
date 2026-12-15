"use client";

import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import { useHomeOverview } from "@/hooks/useModules";
import { formatCurrency, formatNumber } from "@/lib/formatters";

export default function HomePage() {
  const { data: res, isLoading, isError, error, refetch } = useHomeOverview();
  const stats = res?.data?.stats ?? [];
  const activity = res?.data?.recentActivity ?? [];

  const columns = [
    { key: "title", header: "Activity", render: (r) => <span className="font-medium">{r.title}</span> },
    { key: "detail", header: "Details", accessor: "detail" },
    { key: "time", header: "Time", render: (r) => <span className="text-muted-foreground">{r.time}</span> },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <PageShell>
      <PageHeader title="Home" subtitle="Store performance snapshot and recent activity" />

      <StatCardGrid>
        {(isLoading ? Array.from({ length: 4 }) : stats).map((stat, idx) => (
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
            isLoading={isLoading}
          />
        ))}
      </StatCardGrid>

      <div className="rounded-lg border border-border bg-card shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
        <div className="border-b border-border px-4 py-3.5">
          <h2 className="text-sm font-semibold text-foreground">Recent Activity</h2>
        </div>
        <DataTable
          columns={columns}
          data={activity}
          isLoading={isLoading}
          isError={isError}
          error={error}
          onRetry={refetch}
        />
      </div>
    </PageShell>
  );
}
