"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Copy, Trash2 } from "lucide-react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import { useSaveWebsiteConfig } from "@/hooks/useWebsite";
import { formatDate } from "@/lib/formatters";

export default function WebsitePagesPage() {
  const router = useRouter();
  const pages = useWebsiteBuilderStore((s) => s.config.pages);
  const config = useWebsiteBuilderStore((s) => s.config);
  const setActivePage = useWebsiteBuilderStore((s) => s.setActivePage);
  const addPage = useWebsiteBuilderStore((s) => s.addPage);
  const duplicatePage = useWebsiteBuilderStore((s) => s.duplicatePage);
  const deletePage = useWebsiteBuilderStore((s) => s.deletePage);
  const saveConfig = useSaveWebsiteConfig();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({ name: "", slug: "" });

  const handleAddPage = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) {
      toast.error("Page name and slug are required.");
      return;
    }
    addPage(form);
    toast.success(`Page "${form.name}" created.`);
    setDialogOpen(false);
    setForm({ name: "", slug: "" });
  };

  const handleEditPage = (pageId) => {
    setActivePage(pageId);
    router.push("/admin/website/customize");
  };

  const columns = [
    {
      key: "name",
      header: "Page",
      render: (row) => (
        <div>
          <p className="font-semibold text-foreground">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.slug}</p>
        </div>
      ),
    },
    {
      key: "sections",
      header: "Sections",
      render: (row) => <span>{row.sections?.length ?? 0} sections</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status || "DRAFT"} />,
    },
    {
      key: "updatedAt",
      header: "Last edited",
      render: (row) => (
        <span className="text-muted-foreground">{formatDate(row.updatedAt)}</span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={() => handleEditPage(row.id)}
            title="Edit in customizer"
            aria-label={`Edit ${row.name}`}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={() => {
              duplicatePage(row.id);
              toast.success(`Duplicated "${row.name}".`);
            }}
            title="Duplicate page"
            aria-label={`Duplicate ${row.name}`}
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-danger"
            disabled={pages.length <= 1}
            onClick={() => setDeleteTarget(row)}
            title="Delete page"
            aria-label={`Delete ${row.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Pages"
        subtitle="Manage storefront pages and open them in the visual customizer"
        actions={[
          {
            label: "Add page",
            icon: Plus,
            variant: "default",
            onClick: () => setDialogOpen(true),
          },
        ]}
      />

      <div className="rounded-lg border border-border bg-card shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)] overflow-hidden">
        <DataTable
          columns={columns}
          data={pages}
          renderMobileCard={(row) => (
            <div className="space-y-2.5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">{row.name}</p>
                  <p className="text-xs text-muted-foreground">{row.slug}</p>
                </div>
                <StatusBadge status={row.status || "DRAFT"} />
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{row.sections?.length ?? 0} sections</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleEditPage(row.id)}
                >
                  Customize
                </Button>
              </div>
            </div>
          )}
        />
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Add page</DialogTitle>
            <DialogDescription>
              Create a new page for your storefront.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddPage} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="page-name">Page title</Label>
              <Input
                id="page-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. FAQ"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="page-slug">URL slug</Label>
              <Input
                id="page-slug"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="/faq"
                required
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Create page</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete page"
        description={`Delete "${deleteTarget?.name}"? This will remove all its sections.`}
        confirmLabel="Delete"
        onConfirm={() => {
          if (!deleteTarget) return;
          deletePage(deleteTarget.id);
          saveConfig.mutate(config);
          toast.success(`Deleted "${deleteTarget.name}".`);
          setDeleteTarget(null);
        }}
      />
    </PageShell>
  );
}
