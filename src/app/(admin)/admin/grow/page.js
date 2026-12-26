"use client";

import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { useGrowOverview } from "@/hooks/useModules";
import { formatCurrency } from "@/lib/formatters";

export default function GrowPage() {
  const { data: res, isLoading, isError, error, refetch } = useGrowOverview();
  const stats = res?.data?.stats ?? [];
  const recommendations = res?.data?.recommendations ?? [];

  const columns = [
    { key: "channel", header: "Growth Channel", render: (r) => <span className="font-semibold">{r.channel}</span> },
    { key: "impact", header: "Expected Impact", accessor: "impact" },
    { key: "estRevenue", header: "Est. Monthly Lift", accessor: "estRevenue" },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    {
      key: "action",
      header: "Action",
      align: "right",
      render: (r) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => toast.success(`Configured "${r.channel}"`)}
        >
          {r.status === "ACTIVE" ? "Manage" : "Enable"}
        </Button>
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader title="Grow" subtitle="Conversion boosters and retention playbooks" />

      <StatCardGrid>
        {(isLoading ? Array.from({ length: 4 }) : stats).map((stat, idx) => (
          <StatCard
            key={stat?.label || idx}
            label={stat?.label || "Loading"}
            value={stat ? (stat.isCurrency ? formatCurrency(stat.value) : stat.value) : "—"}
            tooltip={stat?.tooltip}
            isLoading={isLoading}
          />
        ))}
      </StatCardGrid>

      <div className="rounded-lg border border-border bg-card shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)] overflow-hidden">
        <div className="border-b border-border px-4 py-3.5">
          <h2 className="text-sm font-semibold text-foreground">Recommended Growth Playbooks</h2>
        </div>
        <DataTable
          columns={columns}
          data={recommendations}
          isLoading={isLoading}
          isError={isError}
          error={error}
          onRetry={refetch}
        />
      </div>
    </PageShell>
  );
}
