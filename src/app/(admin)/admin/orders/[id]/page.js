"use client";

import { Suspense, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ExternalLink,
  FileText,
  Loader2,
  MapPin,
  Package,
  Pencil,
  Phone,
  RefreshCw,
  ShieldCheck,
  Truck,
  User,
  XCircle,
} from "lucide-react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import ErrorState from "@/components/common/ErrorState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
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
import {
  useAdminAddressIntelligence,
  useAdminApplyPendingAddressEdit,
  useAdminApplyPendingOrderEdit,
  useAdminAssignShip,
  useAdminBulkCancel,
  useAdminBulkConfirm,
  useAdminCancelShipment,
  useAdminEnsureShipment,
  useAdminGenerateManifest,
  useAdminOrderDetail,
  useAdminOrderTracking,
  useAdminPickupCalendar,
  useAdminPreviewPendingAddressEdit,
  useAdminPreviewPendingOrderEdit,
  useAdminReassignCourier,
  useAdminRetryPickup,
  useAdminSchedulePickup,
  useAdminSelfPickup,
  useAdminSyncShiprocket,
} from "@/hooks/useOrders";
import {
  downloadOrderLabelFile,
  downloadOrderManifestFile,
  getAdminAddressIntelligence,
  openOrderTaxInvoice,
} from "@/services/orders.service";
import { isPostConfirmOrderStatus } from "@/utils/adminOrderFulfillmentEligibility";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

function formatDateTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

function addLocalDaysYmd(days) {
  const t = new Date();
  t.setDate(t.getDate() + days);
  const y = t.getFullYear();
  const m = String(t.getMonth() + 1).padStart(2, "0");
  const d = String(t.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function OrderDetailContent() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.id ? decodeURIComponent(String(params.id)) : "";

  const {
    data: detailRes,
    isLoading,
    isError,
    error,
    refetch,
  } = useAdminOrderDetail(orderId);

  const order = detailRes?.order || null;
  const fulfillmentPaymentGate = detailRes?.fulfillmentPaymentGate || null;
  const isPending = String(order?.orderStatus || "").toLowerCase() === "pending";
  const isPostConfirm = isPostConfirmOrderStatus(order?.orderStatus);
  const provider =
    String(
      order?.shippingProvider || order?.shipmentInfo?.provider || "shiprocket"
    ).toLowerCase() === "shipmozo"
      ? "shipmozo"
      : "shiprocket";

  const {
    data: trackingRes,
    isFetching: trackingFetching,
    refetch: refetchTracking,
  } = useAdminOrderTracking(orderId, Boolean(order && isPostConfirm));

  const { data: addrIntelRes, refetch: refetchAddrIntel } =
    useAdminAddressIntelligence(orderId, Boolean(order));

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
  const previewItemEdit = useAdminPreviewPendingOrderEdit();
  const applyItemEdit = useAdminApplyPendingOrderEdit();
  const previewAddrEdit = useAdminPreviewPendingAddressEdit();
  const applyAddrEdit = useAdminApplyPendingAddressEdit();

  const [busyKey, setBusyKey] = useState(null);
  const [pickupModalOpen, setPickupModalOpen] = useState(false);
  const [pickupDate, setPickupDate] = useState(() => addLocalDaysYmd(1));
  const [labelModalOpen, setLabelModalOpen] = useState(false);
  const [selfPickupModalOpen, setSelfPickupModalOpen] = useState(false);
  const [selfPickupNote, setSelfPickupNote] = useState("");

  // Edit Pending Items Modal
  const [editItemsOpen, setEditItemsOpen] = useState(false);
  const [itemEdits, setItemEdits] = useState({});
  const [itemEditPreview, setItemEditPreview] = useState(null);

  // Edit Pending Address Modal
  const [editAddrOpen, setEditAddrOpen] = useState(false);
  const [addrForm, setAddrForm] = useState({
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    landmark: "",
    city: "",
    state: "",
    postalCode: "",
  });
  const [alsoUpdateSavedAddress, setAlsoUpdateSavedAddress] = useState(false);
  const [addrPreview, setAddrPreview] = useState(null);

  const { data: pickupCalRes } = useAdminPickupCalendar(
    { daysAhead: 45 },
    pickupModalOpen
  );
  const allowedPickupDates = useMemo(
    () =>
      Array.isArray(pickupCalRes?.calendar?.allowedDates)
        ? pickupCalRes.calendar.allowedDates
        : [],
    [pickupCalRes]
  );

  const ship = order?.shipmentInfo || {};
  const ops = order?.shipmentOps || {};
  const policy = ops?.actionPolicy || order?.actionCapabilities || {};
  const tracking = trackingRes?.tracking || null;
  const addrIntel = addrIntelRes?.data || addrIntelRes || null;

  const canConfirm =
    isPending &&
    (fulfillmentPaymentGate?.canConfirmForFulfillment ??
      policy?.accept ??
      true);

  const handleConfirm = async () => {
    setBusyKey("confirm");
    try {
      const res = await bulkConfirm.mutateAsync({ orderIds: [orderId] });
      const row = res?.results?.find((r) => r.orderId === orderId);
      if (row && row.success === false) {
        throw new Error(row.message || "Confirm failed.");
      }
      toast.success(`Order ${orderId} confirmed`);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Confirm failed.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleCancelOrder = async () => {
    if (!window.confirm("Reject/cancel this pending order? Stock will be restored.")) {
      return;
    }
    setBusyKey("cancel");
    try {
      const res = await bulkCancel.mutateAsync({ orderIds: [orderId] });
      const row = res?.results?.find((r) => r.orderId === orderId);
      if (row && row.success === false) {
        throw new Error(row.message || "Cancel failed.");
      }
      toast.success(`Order ${orderId} cancelled`);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Cancel failed.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleShipNow = async () => {
    setBusyKey("shipNow");
    try {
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
                `${msg || "Quoted courier unavailable."}\n\nAssign suggested courier instead?`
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
      toast.success("Shipment created");
      refetch();
    } catch (err) {
      toast.error(err?.message || "Ship now failed.");
    } finally {
      setBusyKey(null);
    }
  };

  const runFulfillmentAction = async (key) => {
    setBusyKey(key);
    try {
      switch (key) {
        case "manifest":
          await generateManifest.mutateAsync(orderId);
          toast.success("Manifest generated");
          break;
        case "downloadManifest":
          await downloadOrderManifestFile(orderId);
          toast.success("Manifest downloaded");
          break;
        case "invoice":
          await openOrderTaxInvoice(orderId);
          break;
        case "sync":
          await syncShiprocket.mutateAsync(orderId);
          toast.success("Synced with Shiprocket");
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
      refetch();
    } catch (err) {
      toast.error(err?.message || "Action failed.");
    } finally {
      setBusyKey(null);
    }
  };

  const openEditItemsModal = () => {
    const map = {};
    for (const item of order?.items || []) {
      const key = `${item.productId?._id || item.productId}_${item.variantId}`;
      map[key] = Number(item.quantity) || 1;
    }
    setItemEdits(map);
    setItemEditPreview(null);
    setEditItemsOpen(true);
  };

  const buildItemUpdates = () => {
    return (order?.items || [])
      .map((item) => {
        const pid = item.productId?._id || item.productId;
        const vid = item.variantId;
        const key = `${pid}_${vid}`;
        const newQty = Number(itemEdits[key] ?? item.quantity);
        if (newQty === Number(item.quantity)) return null;
        return {
          productId: pid,
          variantId: vid,
          newQuantity: Math.max(0, newQty),
        };
      })
      .filter(Boolean);
  };

  const handlePreviewItemsEdit = async () => {
    const itemUpdates = buildItemUpdates();
    if (!itemUpdates.length) {
      toast.error("No quantity changes made.");
      return;
    }
    try {
      const res = await previewItemEdit.mutateAsync({ orderId, itemUpdates });
      setItemEditPreview(res?.preview || res);
    } catch (err) {
      toast.error(err?.message || "Preview failed.");
    }
  };

  const handleApplyItemsEdit = async () => {
    const itemUpdates = buildItemUpdates();
    if (!itemUpdates.length) return;
    try {
      await applyItemEdit.mutateAsync({ orderId, itemUpdates });
      toast.success("Pending order items updated.");
      setEditItemsOpen(false);
      refetch();
    } catch (err) {
      toast.error(err?.message || "Failed to update items.");
    }
  };

  const openEditAddressModal = () => {
    const a = order?.addressSnapshot || order?.address || {};
    setAddrForm({
      fullName: a.fullName || "",
      phone: a.phone || "",
      addressLine1: a.addressLine1 || "",
      addressLine2: a.addressLine2 || "",
      landmark: a.landmark || "",
      city: a.city || "",
      state: a.state || "",
      postalCode: a.postalCode || "",
    });
    setAlsoUpdateSavedAddress(false);
    setAddrPreview(null);
    setEditAddrOpen(true);
  };

  const handlePreviewAddressEdit = async () => {
    try {
      const res = await previewAddrEdit.mutateAsync({
        orderId,
        addressPatch: addrForm,
        alsoUpdateSavedAddress,
      });
      setAddrPreview(res?.preview || res);
    } catch (err) {
      toast.error(err?.message || "Address preview failed.");
    }
  };

  const handleApplyAddressEdit = async () => {
    try {
      await applyAddrEdit.mutateAsync({
        orderId,
        addressPatch: addrForm,
        alsoUpdateSavedAddress,
      });
      toast.success("Shipping address updated.");
      setEditAddrOpen(false);
      refetch();
      refetchAddrIntel();
    } catch (err) {
      toast.error(err?.message || "Failed to update address.");
    }
  };

  const handleRefreshAddressIntel = async () => {
    try {
      await getAdminAddressIntelligence({ orderId, refresh: true });
      refetchAddrIntel();
      toast.success("Address score refreshed.");
    } catch (err) {
      toast.error(err?.message || "Failed to refresh address score.");
    }
  };

  const addr = order?.addressSnapshot || order?.address || {};
  const pi = order?.paymentInfo || {};
  const balanceDue = Number(order?.balanceDueInr || 0);
  const amountPaid = Number(order?.amountPaidInr || 0);
  const totalAmount = Number(order?.totalAmount || 0);

  return (
    <PageShell>
      {/* Top Bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => router.push("/admin/orders")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Orders
          </button>

          {isLoading ? (
            <Skeleton className="h-8 w-56" />
          ) : order ? (
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {order.orderIdDisplay || order.orderId}
              </h1>
              <span className="rounded-md bg-muted px-2.5 py-0.5 text-xs font-semibold uppercase text-foreground">
                {order.orderStatus}
              </span>
              <span className="rounded-md border border-border px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                {order.paymentStatus}
              </span>
              <span
                className={cn(
                  "rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase",
                  provider === "shipmozo"
                    ? "bg-teal-50 text-teal-800 border-teal-200"
                    : "bg-indigo-50 text-indigo-700 border-indigo-200"
                )}
              >
                {provider}
              </span>
              <span className="text-xs text-muted-foreground">
                • Placed {formatDateTime(order.createdAt)}
              </span>
            </div>
          ) : null}
        </div>

        {order && (
          <div className="flex flex-wrap items-center gap-2">
            {isPending && (
              <>
                <Button
                  size="sm"
                  onClick={handleConfirm}
                  disabled={!canConfirm || Boolean(busyKey)}
                  className="gap-1.5"
                >
                  <Check className="h-3.5 w-3.5" />
                  {busyKey === "confirm" ? "Confirming..." : "Confirm Order"}
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={handleCancelOrder}
                  disabled={Boolean(busyKey)}
                  className="gap-1.5"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Cancel Order
                </Button>
              </>
            )}

            {isPostConfirm && (
              <>
                {!ship.awbCode && !ship.trackingNumber && (
                  <Button
                    size="sm"
                    onClick={handleShipNow}
                    disabled={Boolean(busyKey)}
                    className="gap-1.5"
                  >
                    <Truck className="h-3.5 w-3.5" />
                    {busyKey === "shipNow" ? "Shipping..." : "Ship Now"}
                  </Button>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger
                    disabled={Boolean(busyKey)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium hover:bg-muted"
                  >
                    {busyKey && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Fulfillment Actions
                    <ChevronDown className="h-3.5 w-3.5" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuItem onClick={() => setPickupModalOpen(true)}>
                      Schedule Pickup
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => runFulfillmentAction("manifest")}
                    >
                      Generate Manifest
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => runFulfillmentAction("downloadManifest")}
                    >
                      Download Manifest
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setLabelModalOpen(true)}>
                      Download Label
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => runFulfillmentAction("invoice")}
                    >
                      Tax Invoice
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => runFulfillmentAction("sync")}
                    >
                      Refresh Shiprocket
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => runFulfillmentAction("retryPickup")}
                    >
                      Retry Pickup
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => runFulfillmentAction("reassignCourier")}
                    >
                      Reassign Courier
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setSelfPickupNote("");
                        setSelfPickupModalOpen(true);
                      }}
                    >
                      Self Pickup
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => runFulfillmentAction("cancelShipment")}
                      className="text-destructive focus:text-destructive"
                    >
                      Cancel on Shiprocket
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        )}
      </div>

      {isError ? (
        <ErrorState
          title="Order not found"
          message={error?.message || "Unable to load this order."}
          onRetry={refetch}
        />
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
          <Skeleton className="h-72 rounded-lg" />
          <Skeleton className="h-72 rounded-lg" />
        </div>
      ) : order ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Items */}
            <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  Order Items ({order.items?.length || 0})
                </h2>
                {isPending && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 gap-1.5 text-xs"
                    onClick={openEditItemsModal}
                  >
                    <Pencil className="h-3 w-3" />
                    Edit Items
                  </Button>
                )}
              </div>

              <div className="divide-y divide-border rounded-md border border-border">
                {(order.items || []).map((item, idx) => {
                  const title =
                    item.productId?.name || item.productName || "Product";
                  const img =
                    item.thumbnailUrl ||
                    item.thumbnail ||
                    item.productId?.images?.[0]?.url;
                  const unitPrice =
                    item.priceSnapshot?.sale ?? item.priceSnapshot?.base ?? 0;
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-4 p-3 text-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {img ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={img}
                            alt={title}
                            className="h-12 w-12 rounded-md border border-border object-cover shrink-0"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-md border border-border bg-muted shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-foreground truncate">
                            {title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.sku ? `${item.sku} · ` : ""}
                            {formatCurrency(unitPrice)} × {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold text-foreground shrink-0">
                        {formatCurrency(item.lineTotal)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Pricing Breakdown */}
              <div className="mt-4 space-y-1.5 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                {Number(order.discount || 0) > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>
                      Discount
                      {order.appliedCoupon?.code
                        ? ` (${order.appliedCoupon.code})`
                        : ""}
                    </span>
                    <span>-{formatCurrency(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery Charges</span>
                  <span>{formatCurrency(order.deliveryCharges)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Tax</span>
                  <span>{formatCurrency(order.tax)}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between text-sm font-semibold text-foreground">
                  <span>Total</span>
                  <span>{formatCurrency(totalAmount)}</span>
                </div>
              </div>
            </div>

            {/* Shipment & Tracking */}
            <div className="rounded-lg border border-border bg-card p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Truck className="h-4 w-4 text-muted-foreground" />
                  Shipment &amp; Tracking
                </h2>
                {isPostConfirm && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 gap-1.5 text-xs"
                    disabled={trackingFetching}
                    onClick={() => refetchTracking()}
                  >
                    <RefreshCw
                      className={cn(
                        "h-3 w-3",
                        trackingFetching && "animate-spin"
                      )}
                    />
                    Refresh Tracking
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <p className="text-muted-foreground">AWB / Tracking</p>
                  <p className="font-semibold text-foreground mt-0.5">
                    {ship.awbCode || ship.trackingNumber || "Not assigned"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Courier</p>
                  <p className="font-semibold text-foreground mt-0.5">
                    {ship.courier ||
                      order.shippingSnapshot?.courierName ||
                      "—"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Provider Status</p>
                  <p className="font-semibold text-foreground mt-0.5">
                    {ship.providerStatus || ops.opsStateLabel || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Shiprocket Order ID</p>
                  <p className="font-semibold text-foreground mt-0.5">
                    {ship.shiprocketOrderId || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Pickup ID</p>
                  <p className="font-semibold text-foreground mt-0.5">
                    {ship.shiprocketPickupId || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Pickup Date</p>
                  <p className="font-semibold text-foreground mt-0.5">
                    {ship.pickupDate || "—"}
                  </p>
                </div>
              </div>

              {Array.isArray(tracking?.events) && tracking.events.length > 0 && (
                <div className="border-t border-border pt-3 space-y-2">
                  <p className="text-xs font-semibold text-foreground">
                    Tracking Timeline
                  </p>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {tracking.events.map((ev, i) => (
                      <div
                        key={i}
                        className="flex items-start justify-between gap-3 text-xs border-l-2 border-primary/40 pl-3 py-0.5"
                      >
                        <div>
                          <p className="font-medium text-foreground">
                            {ev.activity || ev.status || "Update"}
                          </p>
                          {ev.location && (
                            <p className="text-muted-foreground">{ev.location}</p>
                          )}
                        </div>
                        <span className="text-muted-foreground whitespace-nowrap">
                          {formatDateTime(ev.date || ev.timestamp)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Payment Summary */}
            <div className="rounded-lg border border-border bg-card p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  Payment Summary
                </h2>
                <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold uppercase">
                  {order.paymentStatus}
                </span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Method</span>
                  <span className="font-medium uppercase">
                    {pi.method || "—"}
                    {pi.splitMode === "advance" ? " (Advance + COD)" : ""}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Bill Total</span>
                  <span className="font-semibold">
                    {formatCurrency(totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Already Paid</span>
                  <span className="font-semibold text-primary">
                    {formatCurrency(amountPaid)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Still Due</span>
                  <span className="font-semibold text-amber-700">
                    {formatCurrency(balanceDue)}
                  </span>
                </div>
                {pi.razorpayOrderId && (
                  <div className="pt-2 border-t border-border text-[11px] text-muted-foreground space-y-0.5">
                    <p>RZP Order: {pi.razorpayOrderId}</p>
                    {pi.razorpayPaymentId && (
                      <p>RZP Payment: {pi.razorpayPaymentId}</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Customer & Address */}
            <div className="rounded-lg border border-border bg-card p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  Customer &amp; Address
                </h2>
                {isPending && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 gap-1.5 text-xs"
                    onClick={openEditAddressModal}
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </Button>
                )}
              </div>

              <div className="space-y-2 text-xs">
                <p className="font-semibold text-foreground flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-muted-foreground" />
                  {addr.fullName || "—"}
                </p>
                <p className="text-muted-foreground flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" />
                  {addr.phone || "—"}
                </p>
                <div className="flex items-start gap-1.5 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <div>
                    <p>{addr.addressLine1}</p>
                    {addr.addressLine2 && <p>{addr.addressLine2}</p>}
                    {addr.landmark && <p>Near {addr.landmark}</p>}
                    <p>
                      {addr.city}, {addr.state} — {addr.postalCode}
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                    Address Intelligence
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-2 text-[11px]"
                    onClick={handleRefreshAddressIntel}
                  >
                    Refresh Score
                  </Button>
                </div>
                <div className="rounded-md bg-muted/50 px-3 py-2 text-xs">
                  {addrIntel?.score != null || ship.addressScore != null ? (
                    <div className="flex items-center justify-between">
                      <span>
                        Score:{" "}
                        <strong>
                          {addrIntel?.score ?? ship.addressScore}
                        </strong>
                      </span>
                      <span className="text-muted-foreground">
                        {addrIntel?.category ?? ship.addressCategory ?? "—"}
                      </span>
                    </div>
                  ) : (
                    <span className="text-muted-foreground">
                      Score not evaluated yet.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Schedule Pickup Dialog */}
      <Dialog open={pickupModalOpen} onOpenChange={setPickupModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Pickup</DialogTitle>
            <DialogDescription>
              Select pickup date for {orderId}.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            {allowedPickupDates.length > 0 ? (
              <select
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="w-full h-9 rounded-md border border-border bg-background px-3 text-sm"
              >
                {allowedPickupDates.map((d) => (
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
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPickupModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              disabled={busyKey === "schedulePickup"}
              onClick={async () => {
                setBusyKey("schedulePickup");
                try {
                  await schedulePickup.mutateAsync({ orderId, pickupDate });
                  toast.success(`Pickup scheduled for ${pickupDate}`);
                  setPickupModalOpen(false);
                  refetch();
                } catch (err) {
                  toast.error(err?.message || "Failed to schedule pickup.");
                } finally {
                  setBusyKey(null);
                }
              }}
            >
              Schedule Pickup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Label Source Dialog */}
      <Dialog open={labelModalOpen} onOpenChange={setLabelModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Download Shipping Label</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-2">
            <Button
              variant="outline"
              onClick={async () => {
                try {
                  await downloadOrderLabelFile(orderId, {
                    labelSource: "custom",
                    shippingProvider: provider,
                  });
                  setLabelModalOpen(false);
                } catch (err) {
                  toast.error(err?.message || "Download failed.");
                }
              }}
            >
              Custom Label
            </Button>
            <Button
              onClick={async () => {
                try {
                  await downloadOrderLabelFile(orderId, {
                    labelSource: provider,
                    shippingProvider: provider,
                  });
                  setLabelModalOpen(false);
                } catch (err) {
                  toast.error(err?.message || "Download failed.");
                }
              }}
            >
              {provider === "shipmozo" ? "Shipmozo Label" : "Shiprocket Label"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Self Pickup Dialog */}
      <Dialog open={selfPickupModalOpen} onOpenChange={setSelfPickupModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Warehouse Self Pickup</DialogTitle>
          </DialogHeader>
          <Input
            value={selfPickupNote}
            onChange={(e) => setSelfPickupNote(e.target.value)}
            placeholder="Optional note"
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSelfPickupModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={async () => {
                try {
                  await selfPickup.mutateAsync({
                    orderId,
                    note: selfPickupNote.trim() || undefined,
                  });
                  toast.success("Marked as Self Pickup");
                  setSelfPickupModalOpen(false);
                  refetch();
                } catch (err) {
                  toast.error(err?.message || "Self pickup failed.");
                }
              }}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Pending Items Dialog */}
      <Dialog open={editItemsOpen} onOpenChange={setEditItemsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Pending Order Items</DialogTitle>
            <DialogDescription>
              Reduce quantities or set to 0 to remove items before confirmation.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-72 overflow-y-auto py-2">
            {(order?.items || []).map((item, idx) => {
              const pid = item.productId?._id || item.productId;
              const vid = item.variantId;
              const key = `${pid}_${vid}`;
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 border-b border-border pb-2 text-xs"
                >
                  <span className="truncate font-medium">
                    {item.productId?.name || item.productName}
                  </span>
                  <Input
                    type="number"
                    min={0}
                    max={item.quantity}
                    value={itemEdits[key] ?? item.quantity}
                    onChange={(e) =>
                      setItemEdits((prev) => ({
                        ...prev,
                        [key]: Math.max(
                          0,
                          Math.min(item.quantity, Number(e.target.value) || 0)
                        ),
                      }))
                    }
                    className="w-20 h-8 text-xs"
                  />
                </div>
              );
            })}
            {itemEditPreview && (
              <div className="rounded-md bg-muted p-3 text-xs space-y-1">
                <p className="font-semibold">Preview Summary</p>
                <p>
                  New Total:{" "}
                  {formatCurrency(itemEditPreview.newTotalAmount ?? totalAmount)}
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={handlePreviewItemsEdit}
              disabled={previewItemEdit.isPending}
            >
              Preview
            </Button>
            <Button
              onClick={handleApplyItemsEdit}
              disabled={applyItemEdit.isPending}
            >
              Apply Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Pending Address Dialog */}
      <Dialog open={editAddrOpen} onOpenChange={setEditAddrOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Shipping Address</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-2 text-xs">
            <div>
              <Label className="text-xs">Full Name</Label>
              <Input
                value={addrForm.fullName}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, fullName: e.target.value })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Phone</Label>
              <Input
                value={addrForm.phone}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, phone: e.target.value })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Address Line 1</Label>
              <Input
                value={addrForm.addressLine1}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, addressLine1: e.target.value })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Address Line 2</Label>
              <Input
                value={addrForm.addressLine2}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, addressLine2: e.target.value })
                }
              />
            </div>
            <div>
              <Label className="text-xs">City</Label>
              <Input
                value={addrForm.city}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, city: e.target.value })
                }
              />
            </div>
            <div>
              <Label className="text-xs">State</Label>
              <Input
                value={addrForm.state}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, state: e.target.value })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Pincode</Label>
              <Input
                value={addrForm.postalCode}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, postalCode: e.target.value })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Landmark</Label>
              <Input
                value={addrForm.landmark}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, landmark: e.target.value })
                }
              />
            </div>
            <label className="sm:col-span-2 flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={alsoUpdateSavedAddress}
                onChange={(e) => setAlsoUpdateSavedAddress(e.target.checked)}
              />
              Also update customer&apos;s saved address
            </label>
            {addrPreview && (
              <div className="sm:col-span-2 rounded-md bg-muted p-2.5 text-xs">
                Preview ready — shipping/serviceability checked.
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={handlePreviewAddressEdit}
              disabled={previewAddrEdit.isPending}
            >
              Preview
            </Button>
            <Button
              onClick={handleApplyAddressEdit}
              disabled={applyAddrEdit.isPending}
            >
              Save Address
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}

export default function OrderDetailPage() {
  return (
    <Suspense fallback={null}>
      <OrderDetailContent />
    </Suspense>
  );
}
