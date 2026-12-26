"use client";

import { Play } from "lucide-react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { useUtilitiesList } from "@/hooks/useModules";
import { formatDate } from "@/lib/formatters";

export default function UtilitiesPage() {
  const { data: res, isLoading, isError, error, refetch } = useUtilitiesList();
  const rows = res?.data ?? [];

  const columns = [
    { key: "name", header: "Utility Tool", render: (r) => <span className="font-semibold">{r.name}</span> },
    { key: "category", header: "Category", accessor: "category" },
    { key: "lastRun", header: "Last Run", render: (r) => <span className="text-muted-foreground">{formatDate(r.lastRun)}</span> },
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
          className="gap-1.5"
          onClick={() => toast.success(`Launched "${r.name}"`)}
        >
          <Play className="h-3.5 w-3.5" />
          Run
        </Button>
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader title="Utilities" subtitle="Store operations, bulk imports, and billing tools" />
      <div className="rounded-lg border border-border bg-card shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)] overflow-hidden">
        <DataTable
          columns={columns}
          data={rows}
          isLoading={isLoading}
          isError={isError}
          error={error}
          onRetry={refetch}
        />
      </div>
    </PageShell>
  );
}
