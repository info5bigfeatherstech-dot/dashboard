"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CreditCard,
  FileText,
  PackageCheck,
  Shield,
  Sliders,
  Tag,
  Truck,
  User,
} from "lucide-react";
import { toast } from "@/lib/toast";
import api, { AUTH_CONTEXT_ADMIN } from "@/services/api";
import { useAuthStore } from "@/store/useAuthStore";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const ADMIN_CFG = { authContext: AUTH_CONTEXT_ADMIN };

const SETTING_TABS = [
  { id: "profile", label: "Profile", group: "Store", icon: User },
  { id: "delivery", label: "Delivery & Shipping", group: "Fulfillment", icon: Truck },
  { id: "same_day", label: "Same-Day Delivery", group: "Fulfillment", icon: PackageCheck },
  { id: "payment", label: "Payment & Checkout", group: "Payments", icon: CreditCard },
  { id: "labels", label: "Label Settings", group: "Fulfillment", icon: Tag },
  { id: "policies", label: "Store Policies", group: "Store", icon: FileText },
  { id: "controls", label: "Controls & Others", group: "Store", icon: Sliders },
];

export default function SettingsPage() {
  const qc = useQueryClient();
  const adminUser = useAuthStore((s) => s.user);
  const [activeTab, setActiveTab] = useState("profile");

  // â”€â”€ 1. Delivery & Shipping Provider â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const { data: shipRes, isLoading: shipLoading } = useQuery({
    queryKey: ["admin-settings-shipping"],
    queryFn: () => api.get("/shipping-provider/admin/settings", ADMIN_CFG),
    enabled: activeTab === "delivery",
  });
  const [shipForm, setShipForm] = useState({
    activeProvider: "shiprocket",
    shipmozoDefaultWarehouseId: "",
  });
  useEffect(() => {
    const s = shipRes?.settings || shipRes?.data || shipRes;
    if (s) {
      setShipForm({
        activeProvider: s.activeProvider || s.provider || "shiprocket",
        shipmozoDefaultWarehouseId: s.shipmozoDefaultWarehouseId || "",
      });
    }
  }, [shipRes]);

  const saveShip = useMutation({
    mutationFn: (body) =>
      api.put("/shipping-provider/admin/settings", body, ADMIN_CFG),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-settings-shipping"] });
      toast.success("Shipping provider settings saved.");
    },
    onError: (err) => toast.error(err?.message || "Failed to save."),
  });

  const testShipmozo = useMutation({
    mutationFn: () =>
      api.post("/shipping-provider/admin/shipmozo/test", {}, ADMIN_CFG),
    onSuccess: () => toast.success("Shipmozo connection OK."),
    onError: (err) => toast.error(err?.message || "Shipmozo test failed."),
  });

  // â”€â”€ 2. Same-Day Delivery â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const { data: sameDayRes, isLoading: sameDayLoading } = useQuery({
    queryKey: ["admin-settings-sameday"],
    queryFn: () => api.get("/admin/same-day-delivery/settings", ADMIN_CFG),
    enabled: activeTab === "same_day",
  });
  const [sameDayForm, setSameDayForm] = useState({
    enabled: false,
    cutoffHour: "14",
    extraChargeInr: "0",
    pincodesText: "",
  });
  useEffect(() => {
    const s = sameDayRes?.settings || sameDayRes?.data || sameDayRes;
    if (s) {
      setSameDayForm({
        enabled: Boolean(s.enabled),
        cutoffHour: String(s.cutoffHour ?? 14),
        extraChargeInr: String(s.extraChargeInr ?? 0),
        pincodesText: Array.isArray(s.pincodes) ? s.pincodes.join(", ") : "",
      });
    }
  }, [sameDayRes]);

  const saveSameDay = useMutation({
    mutationFn: (body) =>
      api.put("/admin/same-day-delivery/settings", body, ADMIN_CFG),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-settings-sameday"] });
      toast.success("Same-day delivery settings saved.");
    },
    onError: (err) => toast.error(err?.message || "Failed to save."),
  });

  // â”€â”€ 3. Payment & Checkout â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const { data: payRes, isLoading: payLoading } = useQuery({
    queryKey: ["admin-settings-payment"],
    queryFn: () => api.get("/checkout/admin/settings", ADMIN_CFG),
    enabled: activeTab === "payment",
  });
  const [payForm, setPayForm] = useState({
    codEnabled: true,
    onlineEnabled: true,
    advancePercent: "0",
    freeShippingThresholdInr: "999",
  });
  useEffect(() => {
    const s = payRes?.settings || payRes?.data || payRes;
    if (s) {
      setPayForm({
        codEnabled: s.codEnabled !== false,
        onlineEnabled: s.onlineEnabled !== false,
        advancePercent: String(s.advancePercent ?? 0),
        freeShippingThresholdInr: String(s.freeShippingThresholdInr ?? 999),
      });
    }
  }, [payRes]);

  const savePayment = useMutation({
    mutationFn: (body) => api.put("/checkout/admin/settings", body, ADMIN_CFG),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-settings-payment"] });
      toast.success("Payment & checkout settings saved.");
    },
    onError: (err) => toast.error(err?.message || "Failed to save."),
  });

  // â”€â”€ 4. Label Settings â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const { data: labelRes, isLoading: labelLoading } = useQuery({
    queryKey: ["admin-settings-labels"],
    queryFn: () =>
      api.get("/shipping-provider/admin/shipmozo-label-settings", ADMIN_CFG),
    enabled: activeTab === "labels",
  });
  const [labelForm, setLabelForm] = useState({
    printLogo: false,
    logoUrl: "",
    showSupportDetails: true,
    supportMobile: "",
    supportEmail: "",
    showPaymentMode: true,
    showCustomerAddress: true,
    showCustomerPhone: false,
    showOrderBarcode: true,
    showAwbBarcode: true,
    showRoutingCode: true,
    showRtoRoutingCode: true,
    showPickupName: true,
    showPickupAddress: true,
    showPickupPhone: true,
    showGstin: false,
    sellerName: "",
    gstin: "",
    trimSkuChars: "10",
    trimProductNameChars: "10",
    maxLineItems: "10",
    showItem: true,
    showSku: true,
    showQuantity: true,
    showPrice: false,
    showTotalAmount: true,
    showHsn: false,
    showShippingCharges: false,
    showCollectableAmount: true,
    showTotalQuantity: true,
    showAllItems: false,
    showNotes: true,
    showInvoiceNumber: true,
    showInvoiceDate: true,
    showOrderDate: true,
    showOrderTotal: true,
    showEwayBill: true,
    showPoweredBy: true,
    showAutoGeneratedDisclaimer: true,
    notesText: "",
  });
  useEffect(() => {
    const s =
      labelRes?.data?.settings ||
      labelRes?.settings ||
      labelRes?.data ||
      labelRes;
    if (s) {
      setLabelForm((prev) => ({
        ...prev,
        printLogo: Boolean(s.branding?.showLogo ?? s.printLogo ?? s.logo?.enabled),
        logoUrl:
          s.branding?.logoUrl ||
          s.logoUrl ||
          s.logo?.url ||
          s.labelLogoUrl ||
          labelRes?.data?.logoUrl ||
          labelRes?.logoUrl ||
          "",
        showSupportDetails: s.showSupportDetails !== false,
        supportMobile: s.supportMobile || s.supportPhone || "",
        supportEmail: s.supportEmail || "",
        showPaymentMode: s.showPaymentMode !== false,
        showCustomerAddress: s.showCustomerAddress !== false,
        showCustomerPhone: Boolean(s.showCustomerPhone),
        showOrderBarcode: s.showOrderBarcode !== false,
        showAwbBarcode: s.showAwbBarcode !== false,
        showRoutingCode: s.showRoutingCode !== false,
        showRtoRoutingCode: s.showRtoRoutingCode !== false,
        showPickupName: s.pickup?.showPickupName !== false,
        showPickupAddress: s.pickup?.showPickupAddress !== false,
        showPickupPhone: s.pickup?.showPickupPhone !== false,
        showGstin: Boolean(s.pickup?.showGstin),
        sellerName: s.pickup?.sellerName || "",
      }));
    }
  }, [labelRes]);

  const [previewHtml, setPreviewHtml] = useState("");

  useEffect(() => {
    if (activeTab !== "labels") return;
    const timer = setTimeout(async () => {
      try {
        const res = await api.post(
          "/shipping-provider/admin/shipmozo-label-settings/preview",
          { settings: labelForm },
          ADMIN_CFG
        );
        const html = res?.html || res?.previewHtml || res?.data?.html || "";
        if (html) setPreviewHtml(html);
      } catch {
        // fallback to local preview
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [activeTab, labelForm]);

  const uploadLabelLogo = useMutation({
    mutationFn: (file) => {
      const fd = new FormData();
      fd.append("logo", file);
      return api.post(
        "/shipping-provider/admin/shipmozo-label-settings/logo",
        fd,
        ADMIN_CFG
      );
    },
    onSuccess: (res) => {
      const s = res?.data?.settings || res?.settings || res?.data || res;
      const url =
        s?.branding?.logoUrl ||
        s?.logo?.url ||
        s?.logoUrl ||
        s?.labelLogoUrl ||
        res?.data?.logoUrl ||
        res?.logoUrl ||
        res?.url ||
        "";
      setLabelForm((prev) => ({ ...prev, logoUrl: url, printLogo: true }));
      qc.invalidateQueries({ queryKey: ["admin-settings-labels"] });
      toast.success("Label logo uploaded.");
    },
    onError: (err) => toast.error(err?.message || "Logo upload failed."),
  });

  const deleteLabelLogo = useMutation({
    mutationFn: () =>
      api.delete(
        "/shipping-provider/admin/shipmozo-label-settings/logo",
        ADMIN_CFG
      ),
    onSuccess: () => {
      setLabelForm((prev) => ({ ...prev, logoUrl: "", printLogo: false }));
      qc.invalidateQueries({ queryKey: ["admin-settings-labels"] });
      toast.success("Label logo removed.");
    },
    onError: (err) => toast.error(err?.message || "Failed to remove logo."),
  });

  const saveLabel = useMutation({
    mutationFn: (body) =>
      api.put(
        "/shipping-provider/admin/shipmozo-label-settings",
        { settings: body },
        ADMIN_CFG
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-settings-labels"] });
      toast.success("Label settings saved.");
    },
    onError: (err) => toast.error(err?.message || "Failed to save."),
  });

  return (
    <PageShell>
      <PageHeader
        title="Settings"
        description="Configure shipping providers, payments, labels, and store preferences."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[15rem_1fr] gap-6">
        {/* Left Tab Rail */}
        <aside className="rounded-lg border border-border bg-card p-2 h-fit space-y-1">
          {SETTING_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </aside>

        {/* Right Panel */}
        <div className="rounded-lg border border-border bg-card p-5 sm:p-6 shadow-sm">
          {activeTab === "profile" && (
            <div className="space-y-4 max-w-lg text-xs">
              <div className="flex items-center gap-2 pb-2 border-b border-border">
                <Shield className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-semibold">Admin Profile</h2>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Name</Label>
                <Input readOnly value={adminUser?.name || "Admin"} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Email</Label>
                <Input readOnly value={adminUser?.email || "â€”"} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Role</Label>
                <Input readOnly value={adminUser?.role || "admin"} />
              </div>
            </div>
          )}

          {activeTab === "delivery" && (
            <div className="space-y-4 max-w-lg text-xs">
              <h2 className="text-sm font-semibold border-b border-border pb-2">
                Delivery &amp; Shipping Provider
              </h2>
              {shipLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : (
                <>
                  <div className="space-y-1">
                    <Label className="text-xs">Active Provider</Label>
                    <select
                      value={shipForm.activeProvider}
                      onChange={(e) =>
                        setShipForm({ ...shipForm, activeProvider: e.target.value })
                      }
                      className="w-full h-9 rounded-md border border-border bg-background px-3 text-xs"
                    >
                      <option value="shiprocket">Shiprocket</option>
                      <option value="shipmozo">Shipmozo</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Shipmozo Default Warehouse ID</Label>
                    <Input
                      value={shipForm.shipmozoDefaultWarehouseId}
                      onChange={(e) =>
                        setShipForm({
                          ...shipForm,
                          shipmozoDefaultWarehouseId: e.target.value,
                        })
                      }
                      placeholder="Optional warehouse ID"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      disabled={saveShip.isPending}
                      onClick={() => saveShip.mutate(shipForm)}
                    >
                      {saveShip.isPending ? "Saving..." : "Save Settings"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={testShipmozo.isPending}
                      onClick={() => testShipmozo.mutate()}
                    >
                      Test Shipmozo
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === "same_day" && (
            <div className="space-y-4 max-w-lg text-xs">
              <h2 className="text-sm font-semibold border-b border-border pb-2">
                Same-Day Delivery
              </h2>
              {sameDayLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : (
                <>
                  <label className="flex items-center gap-2 font-medium">
                    <input
                      type="checkbox"
                      checked={sameDayForm.enabled}
                      onChange={(e) =>
                        setSameDayForm({
                          ...sameDayForm,
                          enabled: e.target.checked,
                        })
                      }
                    />
                    Enable Same-Day Delivery
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Cutoff Hour (24h)</Label>
                      <Input
                        type="number"
                        value={sameDayForm.cutoffHour}
                        onChange={(e) =>
                          setSameDayForm({
                            ...sameDayForm,
                            cutoffHour: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Extra Charge (â‚¹)</Label>
                      <Input
                        type="number"
                        value={sameDayForm.extraChargeInr}
                        onChange={(e) =>
                          setSameDayForm({
                            ...sameDayForm,
                            extraChargeInr: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Serviceable Pincodes (comma-separated)</Label>
                    <Textarea
                      rows={3}
                      value={sameDayForm.pincodesText}
                      onChange={(e) =>
                        setSameDayForm({
                          ...sameDayForm,
                          pincodesText: e.target.value,
                        })
                      }
                      placeholder="110001, 110045"
                    />
                  </div>
                  <Button
                    size="sm"
                    disabled={saveSameDay.isPending}
                    onClick={() =>
                      saveSameDay.mutate({
                        enabled: sameDayForm.enabled,
                        cutoffHour: Number(sameDayForm.cutoffHour) || 14,
                        extraChargeInr: Number(sameDayForm.extraChargeInr) || 0,
                        pincodes: sameDayForm.pincodesText
                          .split(",")
                          .map((p) => p.trim())
                          .filter(Boolean),
                      })
                    }
                  >
                    {saveSameDay.isPending ? "Saving..." : "Save Same-Day Settings"}
                  </Button>
                </>
              )}
            </div>
          )}

          {activeTab === "payment" && (
            <div className="space-y-4 max-w-lg text-xs">
              <h2 className="text-sm font-semibold border-b border-border pb-2">
                Payment &amp; Checkout
              </h2>
              {payLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : (
                <>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2 font-medium">
                      <input
                        type="checkbox"
                        checked={payForm.onlineEnabled}
                        onChange={(e) =>
                          setPayForm({
                            ...payForm,
                            onlineEnabled: e.target.checked,
                          })
                        }
                      />
                      Online Payment (Razorpay)
                    </label>
                    <label className="flex items-center gap-2 font-medium">
                      <input
                        type="checkbox"
                        checked={payForm.codEnabled}
                        onChange={(e) =>
                          setPayForm({
                            ...payForm,
                            codEnabled: e.target.checked,
                          })
                        }
                      />
                      Cash on Delivery (COD)
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Advance % (Partial COD)</Label>
                      <Input
                        type="number"
                        value={payForm.advancePercent}
                        onChange={(e) =>
                          setPayForm({
                            ...payForm,
                            advancePercent: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Free Shipping Above (â‚¹)</Label>
                      <Input
                        type="number"
                        value={payForm.freeShippingThresholdInr}
                        onChange={(e) =>
                          setPayForm({
                            ...payForm,
                            freeShippingThresholdInr: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <Button
                    size="sm"
                    disabled={savePayment.isPending}
                    onClick={() =>
                      savePayment.mutate({
                        codEnabled: payForm.codEnabled,
                        onlineEnabled: payForm.onlineEnabled,
                        advancePercent: Number(payForm.advancePercent) || 0,
                        freeShippingThresholdInr:
                          Number(payForm.freeShippingThresholdInr) || 0,
                      })
                    }
                  >
                    {savePayment.isPending ? "Saving..." : "Save Payment Settings"}
                  </Button>
                </>
              )}
            </div>
          )}

          {activeTab === "labels" && (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div>
                  <h2 className="text-sm font-semibold">
                    Shipmozo Label Settings
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    Applies to Standard (E-comm) Shipmozo orders. Print size is
                    4Ã—6 inch.
                  </p>
                </div>
                <Button
                  size="sm"
                  disabled={saveLabel.isPending}
                  onClick={() => saveLabel.mutate(labelForm)}
                >
                  {saveLabel.isPending ? "Saving..." : "Save"}
                </Button>
              </div>

              {labelLoading ? (
                <Skeleton className="h-48 w-full" />
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left: Controls */}
                  <div className="space-y-4">
                    <div className="rounded-md border border-border p-4 space-y-3">
                      <p className="text-[11px] font-bold uppercase text-muted-foreground">
                        Label Logo
                      </p>
                      <label className="flex items-center gap-2 font-medium">
                        <input
                          type="checkbox"
                          checked={labelForm.printLogo}
                          onChange={(e) =>
                            setLabelForm({
                              ...labelForm,
                              printLogo: e.target.checked,
                            })
                          }
                        />
                        Print logo on label (Ship To section, right side)
                      </label>
                      <div className="flex items-center gap-3">
                        {labelForm.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={labelForm.logoUrl}
                            alt="Label logo"
                            className="h-14 w-20 rounded border border-border object-contain bg-muted/30"
                          />
                        ) : (
                          <div className="h-14 w-20 rounded border border-dashed border-border flex items-center justify-center text-[11px] text-muted-foreground">
                            No logo
                          </div>
                        )}
                        <div className="flex flex-wrap gap-2">
                          <label className="inline-flex h-8 cursor-pointer items-center rounded-md border border-border bg-background px-3 text-xs font-medium hover:bg-muted">
                            {uploadLabelLogo.isPending
                              ? "Uploading..."
                              : "Upload logo"}
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) uploadLabelLogo.mutate(f);
                              }}
                            />
                          </label>
                          {labelForm.logoUrl && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 text-xs text-destructive"
                              onClick={() => deleteLabelLogo.mutate()}
                            >
                              Remove
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-md border border-border p-4 space-y-3">
                      <p className="text-[11px] font-bold uppercase text-muted-foreground">
                        Support Details
                      </p>
                      <label className="flex items-center gap-2 font-medium">
                        <input
                          type="checkbox"
                          checked={labelForm.showSupportDetails}
                          onChange={(e) =>
                            setLabelForm({
                              ...labelForm,
                              showSupportDetails: e.target.checked,
                            })
                          }
                        />
                        Customer support details
                      </label>
                      <Input
                        placeholder="Support mobile"
                        value={labelForm.supportMobile}
                        onChange={(e) =>
                          setLabelForm({
                            ...labelForm,
                            supportMobile: e.target.value,
                          })
                        }
                      />
                      <Input
                        placeholder="Support email"
                        value={labelForm.supportEmail}
                        onChange={(e) =>
                          setLabelForm({
                            ...labelForm,
                            supportEmail: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="rounded-md border border-border p-4 space-y-2.5">
                      <p className="text-[11px] font-bold uppercase text-muted-foreground">
                        Delivery Details
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          ["showPaymentMode", "Payment mode"],
                          ["showCustomerAddress", "Customer address"],
                          ["showCustomerPhone", "Customer phone number"],
                          ["showOrderBarcode", "Order barcode"],
                          ["showAwbBarcode", "AWB barcode"],
                          ["showRoutingCode", "Routing code"],
                          ["showRtoRoutingCode", "RTO routing code"],
                        ].map(([key, label]) => (
                          <label
                            key={key}
                            className="flex items-center gap-2 text-xs"
                          >
                            <input
                              type="checkbox"
                              checked={Boolean(labelForm[key])}
                              onChange={(e) =>
                                setLabelForm({
                                  ...labelForm,
                                  [key]: e.target.checked,
                                })
                              }
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-md border border-border p-4 space-y-3">
                      <p className="text-[11px] font-bold uppercase text-muted-foreground">
                        Pickup Details
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          ["showPickupName", "Pickup name"],
                          ["showPickupAddress", "Pickup address"],
                          ["showPickupPhone", "Pickup phone number"],
                          ["showGstin", "GSTIN"],
                        ].map(([key, label]) => (
                          <label
                            key={key}
                            className="flex items-center gap-2 text-xs"
                          >
                            <input
                              type="checkbox"
                              checked={Boolean(labelForm[key])}
                              onChange={(e) =>
                                setLabelForm({
                                  ...labelForm,
                                  [key]: e.target.checked,
                                })
                              }
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Shipped By name</Label>
                        <Input
                          placeholder="Leave blank to print address only"
                          value={labelForm.sellerName}
                          onChange={(e) =>
                            setLabelForm({
                              ...labelForm,
                              sellerName: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">GSTIN</Label>
                        <Input
                          placeholder="GSTxxxxxxxxxx"
                          value={labelForm.gstin}
                          onChange={(e) =>
                            setLabelForm({ ...labelForm, gstin: e.target.value })
                          }
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-1">
                          <Label className="text-xs">Trim SKU upto</Label>
                          <Input
                            type="number"
                            value={labelForm.trimSkuChars}
                            onChange={(e) =>
                              setLabelForm({
                                ...labelForm,
                                trimSkuChars: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Trim name upto</Label>
                          <Input
                            type="number"
                            value={labelForm.trimProductNameChars}
                            onChange={(e) =>
                              setLabelForm({
                                ...labelForm,
                                trimProductNameChars: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Line items</Label>
                          <Input
                            type="number"
                            value={labelForm.maxLineItems}
                            onChange={(e) =>
                              setLabelForm({
                                ...labelForm,
                                maxLineItems: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div className="rounded-md border border-border p-4 space-y-2.5">
                      <p className="text-[11px] font-bold uppercase text-muted-foreground">
                        Order &amp; Product Details
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          ["showItem", "Item"],
                          ["showSku", "SKU"],
                          ["showQuantity", "Quantity"],
                          ["showPrice", "Price"],
                          ["showTotalAmount", "Total amount"],
                          ["showHsn", "HSN"],
                          ["showShippingCharges", "Shipping charges"],
                          ["showCollectableAmount", "Collectable amount"],
                          ["showTotalQuantity", "Total quantity"],
                          ["showAllItems", "Show all items"],
                        ].map(([key, label]) => (
                          <label
                            key={key}
                            className="flex items-center gap-2 text-xs"
                          >
                            <input
                              type="checkbox"
                              checked={Boolean(labelForm[key])}
                              onChange={(e) =>
                                setLabelForm({
                                  ...labelForm,
                                  [key]: e.target.checked,
                                })
                              }
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-md border border-border p-4 space-y-3">
                      <p className="text-[11px] font-bold uppercase text-muted-foreground">
                        Miscellaneous
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          ["showNotes", "Notes"],
                          ["showInvoiceNumber", "Invoice number"],
                          ["showInvoiceDate", "Invoice date"],
                          ["showOrderDate", "Order date"],
                          ["showOrderTotal", "Show order total"],
                          ["showEwayBill", "E-way bill no"],
                          ["showPoweredBy", "Powered by branding"],
                          [
                            "showAutoGeneratedDisclaimer",
                            "Auto-generated disclaimer",
                          ],
                        ].map(([key, label]) => (
                          <label
                            key={key}
                            className="flex items-center gap-2 text-xs"
                          >
                            <input
                              type="checkbox"
                              checked={Boolean(labelForm[key])}
                              onChange={(e) =>
                                setLabelForm({
                                  ...labelForm,
                                  [key]: e.target.checked,
                                })
                              }
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                      <Textarea
                        rows={2}
                        placeholder="Notes shown on the label when Notes is enabled"
                        value={labelForm.notesText}
                        onChange={(e) =>
                          setLabelForm({
                            ...labelForm,
                            notesText: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  {/* Right: 4x6 Preview */}
                  <div className="space-y-2 lg:sticky lg:top-6 h-fit">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-foreground">
                        Label preview (4Ã—6)
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs"
                        onClick={() => window.print()}
                      >
                        Print
                      </Button>
                    </div>
                    <div className="rounded-md border border-slate-300 bg-white p-3 text-[10px] text-slate-900 shadow-xs">
                      {previewHtml ? (
                        <iframe
                          title="Shipmozo Label Preview"
                          srcDoc={previewHtml}
                          className="w-full h-[32rem] border-0 bg-white"
                        />
                      ) : (
                      <div className="border border-slate-800">
                        {/* Ship To */}
                        <div className="flex justify-between items-start border-b border-slate-800 p-2">
                          <div>
                            <p className="font-bold">Ship To</p>
                            <p className="font-semibold">John Wick</p>
                            {labelForm.showCustomerAddress && (
                              <p>
                                221B Baker Street, Connaught Place
                                <br />
                                New Delhi, Delhi, 110001, India
                              </p>
                            )}
                            {labelForm.showCustomerPhone && <p>9876543210</p>}
                          </div>
                          {labelForm.printLogo && labelForm.logoUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={labelForm.logoUrl}
                              alt="Logo"
                              className="h-10 w-16 object-contain"
                            />
                          )}
                        </div>

                        {/* Courier & Dimensions */}
                        <div className="grid grid-cols-2 gap-2 border-b border-slate-800 p-2">
                          <div className="space-y-0.5">
                            <p>Dimensions: 10Ã—10Ã—10</p>
                            {labelForm.showPaymentMode && <p>Payment: COD</p>}
                            {labelForm.showOrderTotal && (
                              <p>Order Total: Rs.11,637</p>
                            )}
                            <p>Weight: 1.5 kg</p>
                            {labelForm.showEwayBill && (
                              <p>EWaybill No: 1234567890</p>
                            )}
                            {labelForm.showRoutingCode && (
                              <p>Routing code: DEL/UKH</p>
                            )}
                            {labelForm.showRtoRoutingCode && (
                              <p>RTO Routing code: DEL/UEY</p>
                            )}
                          </div>
                          <div className="text-right space-y-1">
                            <p className="font-bold">XpressBees 10Kg</p>
                            <p>Shipment ID: 38543821</p>
                            {labelForm.showAwbBarcode && (
                              <div className="font-mono tracking-tighter text-xs border-y border-slate-300 py-1">
                                |||| || ||| |||| ||| ||||
                              </div>
                            )}
                            <p className="font-semibold">AWB: SM1234567890</p>
                          </div>
                        </div>

                        {/* Shipped By & Order Info */}
                        <div className="grid grid-cols-2 gap-2 border-b border-slate-800 p-2">
                          <div className="space-y-0.5">
                            <p className="font-bold">
                              Shipped By (If undelivered, return to)
                            </p>
                            {labelForm.showPickupName && (
                              <p className="font-semibold">
                                {labelForm.sellerName || "Digital Showroom"}
                              </p>
                            )}
                            {labelForm.showPickupAddress && (
                              <p>
                                Block no. 277/553, Satya Sai School,
                                <br />
                                Greater Thane, Maharashtra, 421004
                              </p>
                            )}
                            {labelForm.showPickupPhone && (
                              <p>Phone: 9876543210</p>
                            )}
                            {labelForm.showGstin && labelForm.gstin && (
                              <p>GSTIN: {labelForm.gstin}</p>
                            )}
                            {labelForm.showSupportDetails && (
                              <p>
                                Customer Care:{" "}
                                {labelForm.supportEmail ||
                                  labelForm.supportMobile ||
                                  "support@store.in"}
                              </p>
                            )}
                          </div>
                          <div className="text-right space-y-0.5">
                            <p className="font-bold">
                              Order#: OWB-ECOMM-865438
                            </p>
                            {labelForm.showOrderBarcode && (
                              <div className="font-mono tracking-tighter text-xs border-y border-slate-300 py-1 my-1">
                                |||| ||| |||| || |||
                              </div>
                            )}
                            {labelForm.showInvoiceNumber && (
                              <p>Invoice No: Retail16356</p>
                            )}
                            {labelForm.showInvoiceDate && (
                              <p>Invoice Date: 2025/01/03</p>
                            )}
                            {labelForm.showOrderDate && (
                              <p>Order Date: 2025/01/01</p>
                            )}
                          </div>
                        </div>

                        {/* Items Table */}
                        <table className="w-full text-left border-collapse border-b border-slate-800">
                          <thead>
                            <tr className="border-b border-slate-800 bg-slate-50">
                              {labelForm.showItem && (
                                <th className="p-1.5">Item</th>
                              )}
                              {labelForm.showSku && (
                                <th className="p-1.5">SKU</th>
                              )}
                              {labelForm.showQuantity && (
                                <th className="p-1.5 text-center">Qty</th>
                              )}
                              {labelForm.showTotalAmount && (
                                <th className="p-1.5 text-right">Total</th>
                              )}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            <tr>
                              {labelForm.showItem && (
                                <td className="p-1.5">SP 312 Wir...</td>
                              )}
                              {labelForm.showSku && (
                                <td className="p-1.5">SKU-2734-1</td>
                              )}
                              {labelForm.showQuantity && (
                                <td className="p-1.5 text-center">1</td>
                              )}
                              {labelForm.showTotalAmount && (
                                <td className="p-1.5 text-right">Rs.1,900</td>
                              )}
                            </tr>
                            <tr>
                              {labelForm.showItem && (
                                <td className="p-1.5">Portable M...</td>
                              )}
                              {labelForm.showSku && (
                                <td className="p-1.5">SKU-2823-1</td>
                              )}
                              {labelForm.showQuantity && (
                                <td className="p-1.5 text-center">1</td>
                              )}
                              {labelForm.showTotalAmount && (
                                <td className="p-1.5 text-right">Rs.1,200</td>
                              )}
                            </tr>
                          </tbody>
                        </table>

                        {/* Totals */}
                        <div className="p-2 text-right font-semibold border-b border-slate-800 space-y-0.5">
                          {labelForm.showTotalQuantity && (
                            <p>Total Quantity: 2</p>
                          )}
                          {labelForm.showCollectableAmount && (
                            <p>Collectable Amount: Rs.3,100</p>
                          )}
                        </div>

                        {/* Footer */}
                        <div className="flex justify-between items-center p-2 text-[9px] text-slate-600">
                          <span>
                            {labelForm.showAutoGeneratedDisclaimer
                              ? "This is an auto generated label and does not require any signature."
                              : ""}
                          </span>
                          <span className="font-semibold text-slate-900">
                            {labelForm.showPoweredBy
                              ? "Powered By Digital Showroom"
                              : ""}
                          </span>
                        </div>
                      </div>
                      )}
                    </div>
                  </div>
                  </div>
              )}
            </div>
          )}

          {(activeTab === "policies" || activeTab === "controls") && (
            <div className="space-y-3 max-w-lg text-xs">
              <h2 className="text-sm font-semibold border-b border-border pb-2">
                {activeTab === "policies"
                  ? "Store Policies"
                  : "Controls & Others"}
              </h2>
              <p className="text-muted-foreground">
                Configure store-level preferences, return policies, and checkout
                controls.
              </p>
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
