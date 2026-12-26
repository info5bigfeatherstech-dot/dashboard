"use client";

import { Plus } from "lucide-react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import { useMarketingOverview } from "@/hooks/useModules";
import { formatCurrency, formatNumber } from "@/lib/formatters";

export default function MarketingPage() {
  const { data: res, isLoading, isError, error, refetch } = useMarketingOverview();
  const stats = res?.data?.stats ?? [];
  const campaigns = res?.data?.campaigns ?? [];

  const columns = [
    { key: "name", header: "Campaign / Code", render: (r) => <span className="font-semibold">{r.name}</span> },
    { key: "type", header: "Offer Type", accessor: "type" },
    { key: "redemptions", header: "Redemptions", render: (r) => formatNumber(r.redemptions) },
    { key: "revenue", header: "Revenue", render: (r) => <span className="font-semibold">{formatCurrency(r.revenue)}</span> },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Marketing"
        subtitle="Coupons, discounts, and promotional campaigns"
        actions={[
          {
            label: "New campaign",
            icon: Plus,
            variant: "default",
            onClick: () => toast.info("Campaign builder coming in API phase."),
          },
        ]}
      />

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

      <div className="rounded-lg border border-border bg-card shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)] overflow-hidden">
        <div className="border-b border-border px-4 py-3.5">
          <h2 className="text-sm font-semibold text-foreground">Active & Draft Campaigns</h2>
        </div>
        <DataTable
          columns={columns}
          data={campaigns}
          isLoading={isLoading}
          isError={isError}
          error={error}
          onRetry={refetch}
        />
      </div>
    </PageShell>
  );
}
