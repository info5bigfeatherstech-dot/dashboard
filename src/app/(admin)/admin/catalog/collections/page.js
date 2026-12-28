"use client";

import { useMemo, useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import ErrorState from "@/components/common/ErrorState";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAdminCategories,
  useCreateAdminCategory,
  useDeleteAdminCategory,
  useToggleAdminCategoryVisibility,
  useUpdateAdminCategory,
} from "@/hooks/useCategories";
import { cn } from "@/lib/utils";

export default function CollectionsPage() {
  const { data: res, isLoading, isError, error, refetch } =
    useAdminCategories();
  const createCat = useCreateAdminCategory();
  const updateCat = useUpdateAdminCategory();
  const deleteCat = useDeleteAdminCategory();
  const toggleVisibility = useToggleAdminCategoryVisibility();

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", image: null });

  const rawCategories = useMemo(
    () => res?.categories || res?.data || [],
    [res]
  );

  const categories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rawCategories;
    return rawCategories.filter(
      (c) =>
        String(c.name || "").toLowerCase().includes(q) ||
        String(c.slug || "").toLowerCase().includes(q)
    );
  }, [rawCategories, search]);

  const openCreate = () => {
    setEditingCat(null);
    setForm({ name: "", description: "", image: null });
    setDialogOpen(true);
  };

  const openEdit = (cat) => {
    setEditingCat(cat);
    setForm({
      name: cat.name || "",
      description: cat.description || "",
      image: null,
    });
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Category name is required.");
      return;
    }
    const fd = new FormData();
    fd.append("name", form.name.trim());
    if (form.description) fd.append("description", form.description.trim());
    if (form.image) fd.append("image", form.image);

    try {
      if (editingCat?._id) {
        await updateCat.mutateAsync({ id: editingCat._id, formData: fd });
        toast.success(`Updated "${form.name}".`);
      } else {
        await createCat.mutateAsync(fd);
        toast.success(`Created "${form.name}".`);
      }
      setDialogOpen(false);
    } catch (err) {
      toast.error(err?.message || "Failed to save category.");
    }
  };

  return (
    <PageShell>
      <PageHeader
        title="Collections (Categories)"
        description="Manage storefront categories, visibility, and details."
        actions={[
          {
            label: "Add Category",
            icon: Plus,
            onClick: openCreate,
          },
        ]}
      />

      <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-border p-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className="h-8 pl-8 pr-8 text-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <span className="text-xs text-muted-foreground">
            {categories.length} categories
          </span>
        </div>

        {isError ? (
          <ErrorState
            title="Failed to load categories"
            message={error?.message || "Unable to fetch categories."}
            onRetry={refetch}
          />
        ) : isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No categories found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-muted/40 border-b border-border text-[11px] uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Visibility</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {categories.map((cat) => {
                  const imgUrl =
                    typeof cat.image === "string"
                      ? cat.image
                      : cat.image?.url || "";
                  return (
                    <tr key={cat._id || cat.slug} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {imgUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={imgUrl}
                              alt={cat.name}
                              className="h-10 w-10 rounded-md border border-border object-cover shrink-0"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-md border border-border bg-muted shrink-0" />
                          )}
                          <div>
                            <p className="font-semibold text-foreground capitalize">
                              {cat.name}
                            </p>
                            {cat.description && (
                              <p className="text-[11px] text-muted-foreground line-clamp-1 max-w-xs">
                                {cat.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-muted-foreground">
                        {cat.slug}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            toggleVisibility.mutate(
                              { id: cat._id, isHidden: !cat.isHidden },
                              {
                                onSuccess: () =>
                                  toast.success(
                                    cat.isHidden
                                      ? `"${cat.name}" is now visible`
                                      : `"${cat.name}" is now hidden`
                                  ),
                                onError: (err) =>
                                  toast.error(err?.message || "Toggle failed."),
                              }
                            )
                          }
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold",
                            cat.isHidden
                              ? "bg-muted text-muted-foreground"
                              : "bg-emerald-50 text-emerald-700"
                          )}
                        >
                          {cat.isHidden ? (
                            <>
                              <EyeOff className="h-3 w-3" /> Hidden
                            </>
                          ) : (
                            <>
                              <Eye className="h-3 w-3" /> Visible
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEdit(cat)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => setDeleteTarget(cat)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCat ? `Edit "${editingCat.name}"` : "Add Category"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-3 text-xs">
            <div className="space-y-1">
              <Label className="text-xs">Name *</Label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Home & Kitchen"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Description</Label>
              <Textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Optional category description"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Image (optional)</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setForm({ ...form, image: e.target.files?.[0] || null })
                }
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
              <Button
                type="submit"
                disabled={createCat.isPending || updateCat.isPending}
              >
                Save Category
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Category"
        description={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        variant="destructive"
        isLoading={deleteCat.isPending}
        onConfirm={() => {
          if (!deleteTarget?._id) return;
          deleteCat.mutate(deleteTarget._id, {
            onSuccess: () => {
              toast.success(`Deleted "${deleteTarget.name}".`);
              setDeleteTarget(null);
            },
            onError: (err) => toast.error(err?.message || "Delete failed."),
          });
        }}
      />
    </PageShell>
  );
}
