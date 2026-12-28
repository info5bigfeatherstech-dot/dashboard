"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Search, Trash2, X } from "lucide-react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import ProductCell from "@/components/common/ProductCell";
import ErrorState from "@/components/common/ErrorState";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAdminArchivedProducts,
  useBulkHardDeleteAdminArchivedProducts,
  useBulkRestoreAdminArchivedProducts,
  useHardDeleteAdminArchivedProduct,
  useRestoreAdminArchivedProduct,
} from "@/hooks/useProducts";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

function getArchivedFields(p) {
  const v0 =
    Array.isArray(p?.variants) && p.variants.length > 0 ? p.variants[0] : null;
  const img =
    p?.images?.[0]?.url ||
    v0?.images?.[0]?.url ||
    (typeof p?.image === "string" ? p.image : "") ||
    "";
  const salePrice = Number(
    v0?.price?.sale ?? v0?.finalPrice ?? p?.minPrice ?? v0?.price?.base ?? 0
  );
  const basePrice = Number(v0?.price?.base ?? p?.maxPrice ?? salePrice);
  const stock = Number(
    v0?.inventory?.quantity ?? p?.totalStock ?? p?.stock ?? 0
  );
  const sku = v0?.productCode || v0?.sku || p?.sku || p?.slug || "—";
  const category =
    typeof p?.category === "object" && p.category !== null
      ? p.category.name || "General"
      : p?.category || "General";

  return { img, salePrice, basePrice, stock, sku, category };
}

export default function ArchivedProductsPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [selectedSlugs, setSelectedSlugs] = useState([]);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const {
    data: res,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useAdminArchivedProducts({ page, limit: 20 }, true);

  const restoreOne = useRestoreAdminArchivedProduct();
  const hardDeleteOne = useHardDeleteAdminArchivedProduct();
  const bulkRestore = useBulkRestoreAdminArchivedProducts();
  const bulkHardDelete = useBulkHardDeleteAdminArchivedProducts();

  const rawProducts = useMemo(() => res?.products || [], [res]);
  const products = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    if (!q) return rawProducts;
    return rawProducts.filter((p) => {
      const d = getArchivedFields(p);
      return (
        String(p.name || "").toLowerCase().includes(q) ||
        String(d.sku || "").toLowerCase().includes(q) ||
        String(d.category || "").toLowerCase().includes(q)
      );
    });
  }, [rawProducts, searchInput]);

  const totalPages = Number(res?.totalPages ?? 1);

  const toggleSelectAll = () => {
    const slugs = products.map((p) => p.slug).filter(Boolean);
    if (slugs.length > 0 && selectedSlugs.length === slugs.length) {
      setSelectedSlugs([]);
    } else {
      setSelectedSlugs(slugs);
    }
  };

  const toggleSelectOne = (slug) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  return (
    <PageShell>
      <PageHeader
        title="Archived Products"
        description="Restore archived products back to catalog or permanently delete them."
      />

      <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
        {/* Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Filter archived products..."
              className="h-8 pl-8 pr-8 text-xs"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <span className="text-xs text-muted-foreground">
            {res?.total ?? products.length} archived product(s)
          </span>
        </div>

        {/* Bulk Actions Bar */}
        {selectedSlugs.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">
                {selectedSlugs.length} selected
              </span>
              <Button
                size="sm"
                variant="outline"
                className="h-7 gap-1 text-xs"
                disabled={bulkBusy}
                onClick={async () => {
                  setBulkBusy(true);
                  try {
                    await bulkRestore.mutateAsync(selectedSlugs);
                    toast.success(`Restored ${selectedSlugs.length} product(s).`);
                    setSelectedSlugs([]);
                  } catch (err) {
                    toast.error(err?.message || "Bulk restore failed.");
                  } finally {
                    setBulkBusy(false);
                  }
                }}
              >
                <RotateCcw className="h-3 w-3" />
                Restore Selected
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="h-7 gap-1 text-xs"
                disabled={bulkBusy}
                onClick={() => setBulkDeleteOpen(true)}
              >
                <Trash2 className="h-3 w-3" />
                Delete Permanently
              </Button>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => setSelectedSlugs([])}
            >
              Clear selection
            </Button>
          </div>
        )}

        {/* Table */}
        {isError ? (
          <ErrorState
            title="Failed to load archived products"
            message={error?.message || "Unable to fetch archived products."}
            onRetry={refetch}
          />
        ) : isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No archived products found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-muted/40 border-b border-border text-[11px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={
                        products.length > 0 &&
                        selectedSlugs.length === products.length
                      }
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {products.map((product) => {
                  const d = getArchivedFields(product);
                  return (
                    <tr
                      key={product._id || product.slug}
                      className={cn(
                        "hover:bg-muted/30 transition-colors",
                        selectedSlugs.includes(product.slug) && "bg-primary/5"
                      )}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedSlugs.includes(product.slug)}
                          onChange={() => toggleSelectOne(product.slug)}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <ProductCell
                          image={d.img}
                          title={product.name}
                          subtitle={`${d.category}${product.brand ? ` • ${product.brand}` : ""}`}
                        />
                      </td>
                      <td className="px-4 py-3 font-mono text-muted-foreground">
                        {d.sku}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-foreground">
                          {formatCurrency(d.salePrice)}
                        </span>
                        {d.basePrice > d.salePrice && (
                          <span className="ml-1.5 text-[11px] text-muted-foreground line-through">
                            {formatCurrency(d.basePrice)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {d.stock} units
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 gap-1 text-xs"
                            onClick={() =>
                              restoreOne.mutate(product.slug, {
                                onSuccess: () =>
                                  toast.success(`Restored "${product.name}".`),
                                onError: (err) =>
                                  toast.error(
                                    err?.message || "Failed to restore."
                                  ),
                              })
                            }
                          >
                            <RotateCcw className="h-3 w-3" />
                            Restore
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => setDeleteTarget(product)}
                            aria-label={`Permanently delete ${product.name}`}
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

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs">
            <span className="text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs"
                disabled={page >= totalPages || isFetching}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Permanently Delete Product"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete Permanently"
        variant="destructive"
        isLoading={hardDeleteOne.isPending}
        onConfirm={() => {
          if (!deleteTarget?.slug) return;
          hardDeleteOne.mutate(deleteTarget.slug, {
            onSuccess: () => {
              toast.success(`Permanently deleted "${deleteTarget.name}".`);
              setDeleteTarget(null);
            },
            onError: (err) => toast.error(err?.message || "Failed to delete."),
          });
        }}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        title="Permanently Delete Selected"
        description={`Are you sure you want to permanently delete ${selectedSlugs.length} archived product(s)? This cannot be undone.`}
        confirmLabel="Delete Permanently"
        variant="destructive"
        isLoading={bulkBusy}
        onConfirm={async () => {
          setBulkBusy(true);
          try {
            await bulkHardDelete.mutateAsync(selectedSlugs);
            toast.success(
              `Permanently deleted ${selectedSlugs.length} product(s).`
            );
            setSelectedSlugs([]);
            setBulkDeleteOpen(false);
          } catch (err) {
            toast.error(err?.message || "Bulk delete failed.");
          } finally {
            setBulkBusy(false);
          }
        }}
      />
    </PageShell>
  );
}
