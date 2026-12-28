"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Plus,
  Search,
  Star,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "@/lib/toast";
import api, { AUTH_CONTEXT_ADMIN } from "@/services/api";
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
import { cn } from "@/lib/utils";

const ADMIN_CFG = { authContext: AUTH_CONTEXT_ADMIN };

export default function CustomerReviewsPage() {
  const qc = useQueryClient();
  const [sourceTab, setSourceTab] = useState("customer"); // "customer" | "admin"
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    productCode: "",
    displayName: "",
    rating: "5",
    comment: "",
    isActive: true,
  });

  const { data: res, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin-reviews", sourceTab, page, search],
    queryFn: () =>
      api.get("/admin/product-reviews", {
        params: {
          page,
          limit: 20,
          source: sourceTab,
          ...(search.trim() ? { search: search.trim() } : {}),
        },
        ...ADMIN_CFG,
      }),
    placeholderData: (prev) => prev,
  });

  const toggleStatus = useMutation({
    mutationFn: ({ id, isActive }) =>
      api.patch(
        `/admin/product-reviews/${encodeURIComponent(String(id))}/status`,
        { isActive },
        ADMIN_CFG
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-reviews"] }),
  });

  const createGenerated = useMutation({
    mutationFn: async (payload) => {
      const vRes = await api.get(
        `/admin/products/variant/${encodeURIComponent(payload.productCode.trim())}`,
        ADMIN_CFG
      );
      const productId = vRes?.product?._id || vRes?.data?._id || vRes?._id;
      if (!productId) {
        throw new Error("Product not found for that code.");
      }
      return api.post(
        "/admin/product-reviews/generated",
        {
          productId,
          rating: Number(payload.rating),
          comment: payload.comment.trim(),
          displayName: payload.displayName.trim(),
          isActive: Boolean(payload.isActive),
        },
        ADMIN_CFG
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-reviews"] }),
  });

  const deleteGenerated = useMutation({
    mutationFn: (id) =>
      api.delete(
        `/admin/product-reviews/generated/${encodeURIComponent(String(id))}`,
        ADMIN_CFG
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-reviews"] }),
  });

  const reviews = res?.reviews || res?.data || [];
  const totalPages = Number(res?.totalPages ?? 1);

  return (
    <PageShell>
      <PageHeader
        title="Customer Reviews"
        description="Moderate customer submissions and manage generated product reviews."
        actions={
          sourceTab === "admin"
            ? [
                {
                  label: "Add Review",
                  icon: Plus,
                  onClick: () => {
                    setForm({
                      productCode: "",
                      displayName: "",
                      rating: "5",
                      comment: "",
                      isActive: true,
                    });
                    setCreateOpen(true);
                  },
                },
              ]
            : undefined
        }
      />

      <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSourceTab("customer");
                setPage(1);
              }}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                sourceTab === "customer"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              )}
            >
              Customer Submissions
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceTab("admin");
                setPage(1);
              }}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                sourceTab === "admin"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              )}
            >
              Generated Reviews
            </button>
          </div>

          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search reviews..."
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
        </div>

        {isError ? (
          <ErrorState
            title="Failed to load reviews"
            message={error?.message || "Unable to fetch reviews."}
            onRetry={refetch}
          />
        ) : isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No reviews found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-muted/40 border-b border-border text-[11px] uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Reviewer</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Comment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {reviews.map((r) => (
                  <tr key={r._id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 max-w-[16rem]">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {r.product?.thumb ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={r.product.thumb}
                            alt={r.product.title || "Product"}
                            className="h-9 w-9 rounded-md border border-border object-cover shrink-0"
                          />
                        ) : (
                          <div className="h-9 w-9 rounded-md border border-border bg-muted shrink-0" />
                        )}
                        <span className="font-medium text-foreground truncate">
                          {r.product?.title || r.productId?.name || r.productName || "—"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <p className="font-medium text-foreground">
                        {r.displayName || r.customer?.name || r.userId?.name || "Customer"}
                      </p>
                      {(r.customer?.email || r.customer?.phone) && (
                        <p className="text-[11px] text-muted-foreground">
                          {r.customer.email || r.customer.phone}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {r.rating}
                      </span>
                    </td>
                    <td className="px-4 py-3 max-w-xs truncate text-muted-foreground">
                      {r.comment || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          toggleStatus.mutate(
                            { id: r._id, isActive: !r.isActive },
                            {
                              onSuccess: () =>
                                toast.success(
                                  r.isActive
                                    ? "Review hidden"
                                    : "Review approved"
                                ),
                              onError: (err) =>
                                toast.error(err?.message || "Update failed."),
                            }
                          )
                        }
                        className={cn(
                          "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold",
                          r.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {r.isActive ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> Active
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3" /> Hidden
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {sourceTab === "admin" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteTarget(r)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs">
            <span className="text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Generated Review</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createGenerated.mutateAsync(form);
                toast.success("Review added.");
                setCreateOpen(false);
              } catch (err) {
                toast.error(err?.message || "Failed to add review.");
              }
            }}
            className="space-y-3 text-xs"
          >
            <div className="space-y-1">
              <Label className="text-xs">Product Code *</Label>
              <Input
                required
                value={form.productCode}
                onChange={(e) =>
                  setForm({ ...form, productCode: e.target.value })
                }
                placeholder="e.g. 9951-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Reviewer Name *</Label>
                <Input
                  required
                  value={form.displayName}
                  onChange={(e) =>
                    setForm({ ...form, displayName: e.target.value })
                  }
                  placeholder="Aarav S."
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Rating (1-5)</Label>
                <Input
                  type="number"
                  min={1}
                  max={5}
                  value={form.rating}
                  onChange={(e) => setForm({ ...form, rating: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Comment *</Label>
              <Textarea
                required
                rows={3}
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                placeholder="Great quality product!"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createGenerated.isPending}>
                Save Review
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Review"
        description="Are you sure you want to delete this generated review?"
        confirmLabel="Delete"
        variant="destructive"
        isLoading={deleteGenerated.isPending}
        onConfirm={() => {
          if (!deleteTarget?._id) return;
          deleteGenerated.mutate(deleteTarget._id, {
            onSuccess: () => {
              toast.success("Review deleted.");
              setDeleteTarget(null);
            },
            onError: (err) => toast.error(err?.message || "Delete failed."),
          });
        }}
      />
    </PageShell>
  );
}
