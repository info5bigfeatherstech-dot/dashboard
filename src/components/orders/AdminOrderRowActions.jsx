"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Loader2 } from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useAdminAssignShip,
  useAdminBulkCancel,
  useAdminBulkConfirm,
  useAdminCancelShipment,
  useAdminEnsureShipment,
  useAdminGenerateManifest,
  useAdminPickupCalendar,
  useAdminReassignCourier,
  useAdminRetryPickup,
  useAdminSchedulePickup,
  useAdminSelfPickup,
  useAdminSyncShiprocket,
} from "@/hooks/useOrders";
import {
  downloadOrderLabelFile,
  downloadOrderManifestFile,
  getAdminOrderTracking,
  openOrderTaxInvoice,
} from "@/services/orders.service";

const ACTION_LABELS = {
  accept: "Accept",
  reject: "Reject",
  shipNow: "Ship now",
  schedulePickup: "Schedule pickup",
  generateManifest: "Generate manifest",
  downloadManifest: "Download manifest",
  downloadLabel: "Download label",
  downloadTaxInvoice: "Tax invoice",
  syncShiprocket: "Refresh Shiprocket",
  refreshTracking: "Refresh tracking",
  retryPickup: "Retry pickup",
  reassignCourier: "Reassign courier",
  cancelShipment: "Cancel on Shiprocket",
  selfPickup: "Self pickup",
  openShiprocket: "Open on Shiprocket",
  openDetail: "Open order",
};

const ACTION_ORDER = [
  "accept",
  "reject",
  "shipNow",
  "schedulePickup",
  "generateManifest",
  "downloadManifest",
  "downloadLabel",
  "downloadTaxInvoice",
  "syncShiprocket",
  "refreshTracking",
  "retryPickup",
  "reassignCourier",
  "selfPickup",
  "cancelShipment",
];

function addLocalDaysYmd(days) {
  const t = new Date();
  t.setDate(t.getDate() + days);
  const y = t.getFullYear();
  const m = String(t.getMonth() + 1).padStart(2, "0");
  const d = String(t.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function AdminOrderRowActions({ order }) {
  const router = useRouter();
  const orderId = order?.orderId;
  const caps = order?.actionCapabilities || {};
  const links = order?.externalLinks || {};
  const provider =
    String(order?.shippingProvider || "shiprocket").toLowerCase() === "shipmozo"
      ? "shipmozo"
      : "shiprocket";

  const bulkConfirm = useAdminBulkConfirm();
  const bulkCancel = useAdminBulkCancel();
  const ensureShipment = useAdminEnsureShipment();
  const assignShip = useAdminAssignShip();
  const schedulePickup = useAdminSchedulePickup();
  const generateManifest = useAdminGenerateManifest();
  const syncShiprocket = useAdminSyncShiprocket();
  const cancelShipment = useAdminCancelShipment();
  const selfPickup = useAdminSelfPickup();
  const retryPickup = useAdminRetryPickup();
  const reassignCourier = useAdminReassignCourier();

  const [busyKey, setBusyKey] = useState(null);
  const [pickupModalOpen, setPickupModalOpen] = useState(false);
  const [pickupDate, setPickupDate] = useState(() => addLocalDaysYmd(1));
  const [labelModalOpen, setLabelModalOpen] = useState(false);
  const [selfPickupModalOpen, setSelfPickupModalOpen] = useState(false);
  const [selfPickupNote, setSelfPickupNote] = useState("");

  const { data: calendarRes } = useAdminPickupCalendar(
    { daysAhead: 45 },
    pickupModalOpen
  );
  const allowedDates = useMemo(
    () =>
      Array.isArray(calendarRes?.calendar?.allowedDates)
        ? calendarRes.calendar.allowedDates
        : [],
    [calendarRes]
  );

  const enabledActions = useMemo(() => {
    return ACTION_ORDER.filter((key) => caps[key] === true);
  }, [caps]);

  const primaryAction = enabledActions[0] || "openDetail";
  const secondaryActions = enabledActions.filter((k) => k !== primaryAction);

  const runAction = async (key) => {
    if (!orderId || busyKey) return;

    if (key === "openDetail") {
      router.push(`/admin/orders/${encodeURIComponent(String(orderId))}`);
      return;
    }
    if (key === "openShiprocket") {
      const url = links.shiprocketOrderUrl || links.shiprocketSupportUrl;
      if (url) window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    if (key === "schedulePickup") {
      setPickupDate(calendarRes?.calendar?.defaultDate || addLocalDaysYmd(1));
      setPickupModalOpen(true);
      return;
    }
    if (key === "downloadLabel") {
      setLabelModalOpen(true);
      return;
    }
    if (key === "selfPickup") {
      setSelfPickupNote("");
      setSelfPickupModalOpen(true);
      return;
    }

    setBusyKey(key);
    try {
      switch (key) {
        case "accept": {
          const res = await bulkConfirm.mutateAsync({ orderIds: [orderId] });
          const row = res?.results?.find((r) => r.orderId === orderId);
          if (row && row.success === false) {
            throw new Error(row.message || "Confirm failed.");
          }
          toast.success(`Order ${orderId} confirmed`);
          break;
        }
        case "reject": {
          if (
            !window.confirm(
              "Reject this pending order? Stock will be restored."
            )
          ) {
            return;
          }
          const res = await bulkCancel.mutateAsync({ orderIds: [orderId] });
          const row = res?.results?.find((r) => r.orderId === orderId);
          if (row && row.success === false) {
            throw new Error(row.message || "Cancel failed.");
          }
          toast.success(`Order ${orderId} rejected`);
          break;
        }
        case "shipNow": {
          const ensureRes = await ensureShipment.mutateAsync(orderId);
          const si = ensureRes?.order?.shipmentInfo || {};
          const sr = ensureRes?.shipment || {};
          const hasAwb = Boolean(
            si.awbCode ||
              si.trackingNumber ||
              sr.awb_code ||
              sr.awbCode ||
              sr.tracking_number
          );
          if (!hasAwb) {
            try {
              await assignShip.mutateAsync({ orderId });
            } catch (err) {
              const msg = err?.message || "";
              if (!msg.includes("AWB_ALREADY_ASSIGNED")) {
                if (
                  window.confirm(
                    `${msg || "Quoted courier unavailable."}\n\nAssign suggested courier instead? Customer total will not change.`
                  )
                ) {
                  await assignShip.mutateAsync({
                    orderId,
                    confirmSubstitute: true,
                  });
                } else {
                  return;
                }
              }
            }
          }
          toast.success(`Shipment created for ${orderId}`);
          break;
        }
        case "generateManifest":
          await generateManifest.mutateAsync(orderId);
          toast.success("Manifest generated");
          break;
        case "downloadManifest":
          await downloadOrderManifestFile(orderId);
          toast.success("Manifest downloaded");
          break;
        case "downloadTaxInvoice":
          await openOrderTaxInvoice(orderId);
          break;
        case "syncShiprocket":
          await syncShiprocket.mutateAsync(orderId);
          toast.success("Synced with Shiprocket");
          break;
        case "refreshTracking":
          await getAdminOrderTracking(orderId);
          toast.success("Tracking refreshed");
          break;
        case "retryPickup":
          await retryPickup.mutateAsync(orderId);
          toast.success("Pickup retry requested");
          break;
        case "reassignCourier":
          await reassignCourier.mutateAsync({
            orderId,
            confirmSuggested: true,
          });
          toast.success("Courier reassigned");
          break;
        case "cancelShipment":
          if (!window.confirm("Cancel this shipment on Shiprocket?")) return;
          await cancelShipment.mutateAsync(orderId);
          toast.success("Shipment cancelled");
          break;
        default:
          break;
      }
    } catch (err) {
      toast.error(err?.message || "Action failed.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleConfirmPickup = async () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(pickupDate)) {
      toast.error("Select a valid pickup date.");
      return;
    }
    setBusyKey("schedulePickup");
    try {
      await schedulePickup.mutateAsync({ orderId, pickupDate });
      toast.success(`Pickup scheduled for ${pickupDate}`);
      setPickupModalOpen(false);
    } catch (err) {
      toast.error(err?.message || "Failed to schedule pickup.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleDownloadLabel = async (labelSource) => {
    setBusyKey("downloadLabel");
    try {
      await downloadOrderLabelFile(orderId, {
        labelSource,
        shippingProvider: provider,
      });
      toast.success("Label downloaded");
      setLabelModalOpen(false);
    } catch (err) {
      toast.error(err?.message || "Failed to download label.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleConfirmSelfPickup = async () => {
    setBusyKey("selfPickup");
    try {
      await selfPickup.mutateAsync({
        orderId,
        note: selfPickupNote.trim() || undefined,
      });
      toast.success("Marked as Self Pickup");
      setSelfPickupModalOpen(false);
    } catch (err) {
      toast.error(err?.message || "Self pickup failed.");
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div
      className="inline-flex items-center gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={Boolean(busyKey)}
        onClick={() => runAction(primaryAction)}
        className="h-7 px-2.5 text-xs font-medium"
      >
        {busyKey === primaryAction && (
          <Loader2 className="mr-1 h-3 w-3 animate-spin" />
        )}
        {ACTION_LABELS[primaryAction] || primaryAction}
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={Boolean(busyKey)}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label={`More actions for ${orderId}`}
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {secondaryActions.map((key) => (
            <DropdownMenuItem
              key={key}
              onClick={() => runAction(key)}
              className={
                key === "reject" || key === "cancelShipment"
                  ? "text-destructive focus:text-destructive"
                  : ""
              }
            >
              {ACTION_LABELS[key] || key}
            </DropdownMenuItem>
          ))}
          {secondaryActions.length > 0 && <DropdownMenuSeparator />}
          <DropdownMenuItem onClick={() => runAction("openDetail")}>
            Open order details
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Schedule Pickup Modal */}
      <Dialog open={pickupModalOpen} onOpenChange={setPickupModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Pickup — {orderId}</DialogTitle>
            <DialogDescription>
              Select a pickup date for this shipment.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Pickup Date</Label>
              {allowedDates.length > 0 ? (
                <select
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full h-9 rounded-md border border-border bg-background px-3 text-sm"
                >
                  {allowedDates.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                />
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPickupModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmPickup}
              disabled={busyKey === "schedulePickup"}
            >
              {busyKey === "schedulePickup"
                ? "Scheduling..."
                : "Schedule Pickup"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Label Source Modal */}
      <Dialog open={labelModalOpen} onOpenChange={setLabelModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Download Shipping Label</DialogTitle>
            <DialogDescription>
              Choose which label format to download for {orderId}.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-2">
            <Button
              variant="outline"
              disabled={busyKey === "downloadLabel"}
              onClick={() => handleDownloadLabel("custom")}
            >
              Custom Label
            </Button>
            <Button
              disabled={busyKey === "downloadLabel"}
              onClick={() => handleDownloadLabel(provider)}
            >
              {provider === "shipmozo" ? "Shipmozo Label" : "Shiprocket Label"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Self Pickup Modal */}
      <Dialog open={selfPickupModalOpen} onOpenChange={setSelfPickupModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Warehouse Self Pickup — {orderId}</DialogTitle>
            <DialogDescription>
              Cancel courier booking (if any) and mark this order delivered via
              warehouse self-pickup.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label className="text-xs">Note (optional)</Label>
            <Input
              value={selfPickupNote}
              onChange={(e) => setSelfPickupNote(e.target.value)}
              placeholder="Customer collected at warehouse"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSelfPickupModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmSelfPickup}
              disabled={busyKey === "selfPickup"}
            >
              {busyKey === "selfPickup" ? "Saving..." : "Confirm Self Pickup"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
