"use client";

import { useState } from "react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useStoreSettings } from "@/hooks/useModules";

const DEFAULT_SETTINGS = {
  storeName: "",
  supportEmail: "",
  currency: "INR (₹)",
  timezone: "Asia/Kolkata (IST)",
  enableWishlist: true,
  enableCod: true,
  autoConfirmOrders: false,
};

export default function SettingsPage() {
  const { data: res, isLoading } = useStoreSettings();
  const [overrides, setOverrides] = useState({});

  const form = { ...DEFAULT_SETTINGS, ...(res?.data || {}), ...overrides };
  const updateField = (key, value) =>
    setOverrides((prev) => ({ ...prev, [key]: value }));

  const handleSave = (e) => {
    e.preventDefault();
    toast.success("Store settings saved.");
  };

  return (
    <PageShell>
      <PageHeader title="Settings" subtitle="General store preferences and checkout rules" />

      <form
        onSubmit={handleSave}
        className="max-w-2xl rounded-lg border border-border bg-card p-6 shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)] space-y-6"
      >
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="store-name">Store name</Label>
                <Input
                  id="store-name"
                  value={form.storeName}
                  onChange={(e) => updateField("storeName", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="support-email">Support email</Label>
                <Input
                  id="support-email"
                  type="email"
                  value={form.supportEmail}
                  onChange={(e) => updateField("supportEmail", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="currency">Currency</Label>
                <Input id="currency" value={form.currency} disabled />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="timezone">Timezone</Label>
                <Input id="timezone" value={form.timezone} disabled />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Enable customer wishlists</p>
                  <p className="text-xs text-muted-foreground">Allow shoppers to save products for later</p>
                </div>
                <Switch
                  checked={form.enableWishlist}
                  onCheckedChange={(v) => updateField("enableWishlist", v)}
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Cash on Delivery (COD)</p>
                  <p className="text-xs text-muted-foreground">Accept COD payments at checkout</p>
                </div>
                <Switch
                  checked={form.enableCod}
                  onCheckedChange={(v) => updateField("enableCod", v)}
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Auto-confirm prepaid orders</p>
                  <p className="text-xs text-muted-foreground">Skip manual verification for paid orders</p>
                </div>
                <Switch
                  checked={form.autoConfirmOrders}
                  onCheckedChange={(v) => updateField("autoConfirmOrders", v)}
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit">Save changes</Button>
            </div>
          </>
        )}
      </form>
    </PageShell>
  );
}
