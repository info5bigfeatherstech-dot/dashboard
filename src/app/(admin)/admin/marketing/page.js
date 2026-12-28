"use client";

import { useState } from "react";
import {
  Pencil,
  Percent,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import ErrorState from "@/components/common/ErrorState";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAdminCoupons,
  useCreateAdminCoupon,
  useDeleteAdminCoupon,
  useToggleAdminCoupon,
  useUpdateAdminCoupon,
} from "@/hooks/useGrow";
import {
  useAdminProducts,
  useBulkUpdateAdminProductFlags,
} from "@/hooks/useProducts";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "coupons", label: "Coupons", icon: Tag },
  { id: "discounts", label: "Discounts", icon: Percent },
];

export default function MarketingPage() {
  const [activeTab, setActiveTab] = useState("coupons");

  // ── Coupons ────────────────────────────────────────────────────────────
  const [couponPage, setCouponPage] = useState(1);
  const [couponSearch, setCouponSearch] = useState("");
  const [couponStatus, setCouponStatus] = useState("all");
  const [couponDialogOpen, setCouponDialogOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [deleteCouponTarget, setDeleteCouponTarget] = useState(null);
  const [couponForm, setCouponForm] = useState({
    code: "",
    discountType: "percentage",
    discountValue: "",
    minOrderAmount: "",
    usageLimit: "",
  });

  const {
    data: couponsRes,
    isLoading: couponsLoading,
    isError: couponsIsError,
    error: couponsError,
    refetch: refetchCoupons,
  } = useAdminCoupons({
    page: couponPage,
    limit: 10,
    status: couponStatus,
    search: couponSearch,
  });

  const createCoupon = useCreateAdminCoupon();
  const updateCoupon = useUpdateAdminCoupon();
  const deleteCoupon = useDeleteAdminCoupon();
  const toggleCoupon = useToggleAdminCoupon();

  const coupons = couponsRes?.coupons || couponsRes?.data || [];
  const couponTotalPages = Number(couponsRes?.totalPages ?? 1);

  // ── Discounts (On-Sale Products) ───────────────────────────────────────
  const [discountPage, setDiscountPage] = useState(1);
  const [discountSearch, setDiscountSearch] = useState("");
  const {
    data: discRes,
    isLoading: discLoading,
    isError: discIsError,
    error: discError,
    refetch: refetchDisc,
  } = useAdminProducts({
    page: discountPage,
    limit: 15,
    search: discountSearch,
    tags: "on-sale",
  });
  const bulkUpdateFlags = useBulkUpdateAdminProductFlags();
  const discountProducts = discRes?.products || [];
  const discTotalPages = Number(discRes?.totalPages ?? 1);

  const openCreateCoupon = () => {
    setEditingCoupon(null);
    setCouponForm({
      code: "",
      discountType: "percentage",
      discountValue: "",
      minOrderAmount: "",
      usageLimit: "",
    });
    setCouponDialogOpen(true);
  };

  const openEditCoupon = (c) => {
    setEditingCoupon(c);
    setCouponForm({
      code: c.code || "",
      discountType: c.discountType || "percentage",
      discountValue: String(c.discountValue ?? ""),
      minOrderAmount: String(c.minOrderAmount ?? ""),
      usageLimit: String(c.usageLimit ?? ""),
    });
    setCouponDialogOpen(true);
  };

  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    if (!couponForm.code.trim() || !couponForm.discountValue) {
      toast.error("Coupon code and discount value are required.");
      return;
    }
    const payload = {
      code: couponForm.code.trim().toUpperCase(),
      discountType: couponForm.discountType,
      discountValue: Number(couponForm.discountValue),
      ...(couponForm.minOrderAmount
        ? { minOrderAmount: Number(couponForm.minOrderAmount) }
        : {}),
      ...(couponForm.usageLimit
        ? { usageLimit: Number(couponForm.usageLimit) }
        : {}),
    };
    try {
      if (editingCoupon?._id) {
        await updateCoupon.mutateAsync({ id: editingCoupon._id, ...payload });
        toast.success(`Updated coupon ${payload.code}`);
      } else {
        await createCoupon.mutateAsync(payload);
        toast.success(`Created coupon ${payload.code}`);
      }
      setCouponDialogOpen(false);
    } catch (err) {
      toast.error(err?.message || "Failed to save coupon.");
    }
  };

  return (
    <PageShell>
      <PageHeader
        title="Marketing"
        description="Manage store coupons and product discount campaigns."
        actions={
          activeTab === "coupons"
            ? [
                {
                  label: "Create Coupon",
                  icon: Plus,
                  onClick: openCreateCoupon,
                },
              ]
            : undefined
        }
      />

      <div className="mb-6 flex items-center gap-2 border-b border-border pb-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ── COUPONS TAB ─────────────────────────────────────────────────── */}
      {activeTab === "coupons" && (
        <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={couponSearch}
                onChange={(e) => {
                  setCouponSearch(e.target.value);
                  setCouponPage(1);
                }}
                placeholder="Search coupons..."
                className="h-8 pl-8 pr-8 text-xs"
              />
              {couponSearch && (
                <button
                  type="button"
                  onClick={() => setCouponSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {["all", "active", "inactive"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setCouponStatus(st);
                    setCouponPage(1);
                  }}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs font-medium capitalize",
                    couponStatus === st
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted"
                  )}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {couponsIsError ? (
            <ErrorState
              title="Failed to load coupons"
              message={couponsError?.message || "Unable to fetch coupons."}
              onRetry={refetchCoupons}
            />
          ) : couponsLoading ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : coupons.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No coupons found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-muted/40 border-b border-border text-[11px] uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Discount</th>
                    <th className="px-4 py-3">Min Order</th>
                    <th className="px-4 py-3">Used</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {coupons.map((c) => (
                    <tr key={c._id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-mono font-semibold">
                        {c.code}
                      </td>
                      <td className="px-4 py-3">
                        {c.discountType === "percentage"
                          ? `${c.discountValue}%`
                          : formatCurrency(c.discountValue)}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {c.minOrderAmount
                          ? formatCurrency(c.minOrderAmount)
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {c.usedCount ?? 0}
                        {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            toggleCoupon.mutate(c._id, {
                              onSuccess: () =>
                                toast.success(`Toggled ${c.code}`),
                              onError: (err) =>
                                toast.error(err?.message || "Toggle failed."),
                            })
                          }
                          className={cn(
                            "rounded-md px-2 py-0.5 text-[11px] font-semibold",
                            c.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          {c.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEditCoupon(c)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => setDeleteCouponTarget(c)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {couponTotalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs">
              <span className="text-muted-foreground">
                Page {couponPage} of {couponTotalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  disabled={couponPage <= 1}
                  onClick={() => setCouponPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  disabled={couponPage >= couponTotalPages}
                  onClick={() => setCouponPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── DISCOUNTS TAB ───────────────────────────────────────────────── */}
      {activeTab === "discounts" && (
        <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border p-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={discountSearch}
                onChange={(e) => {
                  setDiscountSearch(e.target.value);
                  setDiscountPage(1);
                }}
                placeholder="Search discounted products..."
                className="h-8 pl-8 pr-8 text-xs"
              />
            </div>
            <span className="text-xs text-muted-foreground">
              On-Sale Products
            </span>
          </div>

          {discIsError ? (
            <ErrorState
              title="Failed to load discounted products"
              message={discError?.message || "Unable to fetch products."}
              onRetry={refetchDisc}
            />
          ) : discLoading ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : discountProducts.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No on-sale products found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-muted/40 border-b border-border text-[11px] uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Sale Price</th>
                    <th className="px-4 py-3">MRP</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {discountProducts.map((p) => {
                    const v0 = p.variants?.[0];
                    const sale = v0?.price?.sale ?? v0?.price?.base ?? 0;
                    const base = v0?.price?.base ?? sale;
                    return (
                      <tr key={p._id || p.slug} className="hover:bg-muted/30">
                        <td className="px-4 py-3 font-medium text-foreground">
                          {p.name}
                        </td>
                        <td className="px-4 py-3 font-semibold">
                          {formatCurrency(sale)}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground line-through">
                          {formatCurrency(base)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                            onClick={() =>
                              bulkUpdateFlags.mutate(
                                {
                                  slugs: [p.slug],
                                  flagType: "on-sale",
                                  value: false,
                                },
                                {
                                  onSuccess: () => {
                                    toast.success("Removed from On Sale");
                                    refetchDisc();
                                  },
                                  onError: (err) =>
                                    toast.error(err?.message || "Failed"),
                                }
                              )
                            }
                          >
                            Remove Discount
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {discTotalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs">
              <span className="text-muted-foreground">
                Page {discountPage} of {discTotalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  disabled={discountPage <= 1}
                  onClick={() => setDiscountPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  disabled={discountPage >= discTotalPages}
                  onClick={() => setDiscountPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <Dialog open={couponDialogOpen} onOpenChange={setCouponDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCoupon ? `Edit Coupon ${editingCoupon.code}` : "Create Coupon"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveCoupon} className="space-y-3 text-xs">
            <div className="space-y-1">
              <Label className="text-xs">Coupon Code *</Label>
              <Input
                required
                value={couponForm.code}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })
                }
                placeholder="FESTIVE15"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Discount Type</Label>
                <select
                  value={couponForm.discountType}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, discountType: e.target.value })
                  }
                  className="w-full h-9 rounded-md border border-border bg-background px-2 text-xs"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed (₹)</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Value *</Label>
                <Input
                  required
                  type="number"
                  value={couponForm.discountValue}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, discountValue: e.target.value })
                  }
                  placeholder="15"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Min Order (₹)</Label>
                <Input
                  type="number"
                  value={couponForm.minOrderAmount}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, minOrderAmount: e.target.value })
                  }
                  placeholder="199"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Usage Limit</Label>
                <Input
                  type="number"
                  value={couponForm.usageLimit}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, usageLimit: e.target.value })
                  }
                  placeholder="100"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCouponDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createCoupon.isPending || updateCoupon.isPending}
              >
                Save Coupon
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteCouponTarget)}
        onOpenChange={(open) => !open && setDeleteCouponTarget(null)}
        title="Delete Coupon"
        description={`Delete coupon "${deleteCouponTarget?.code}"?`}
        confirmLabel="Delete"
        variant="destructive"
        isLoading={deleteCoupon.isPending}
        onConfirm={() => {
          if (!deleteCouponTarget?._id) return;
          deleteCoupon.mutate(deleteCouponTarget._id, {
            onSuccess: () => {
              toast.success(`Deleted ${deleteCouponTarget.code}`);
              setDeleteCouponTarget(null);
            },
            onError: (err) => toast.error(err?.message || "Delete failed."),
          });
        }}
      />
    </PageShell>
  );
}
