/**
 * Admin Orders status tabs, bucket mappings, and row/bulk action eligibility helpers.
 * Mirrors D:\owb-fe-new\offer\src\utils\adminOrderFulfillmentEligibility.js
 */

export const ORDER_TAB_ORDER = [
  "Pending",
  "Confirmed",
  "Ready to Ship",
  "Processing",
  "In transit",
  "Delivered",
  "RTO",
  "Cancelled",
  "Pickup Exception",
  "Self pickup",
];

export const ORDER_TAB_LABEL_TO_BUCKET = Object.freeze({
  All: "all",
  Pending: "new",
  Confirmed: "bill_sent",
  "Ready to Ship": "ready_to_ship",
  Processing: "ready_to_pick",
  "In transit": "in_transit",
  Delivered: "completed",
  RTO: "rto",
  Cancelled: "others",
  "Pickup Exception": "pickup_exception",
  "Self pickup": "self_pickup",
});

export const BUCKET_KEY_TO_TAB_LABEL = Object.freeze({
  all: "All",
  new: "Pending",
  bill_sent: "Confirmed",
  ready_to_ship: "Ready to Ship",
  pickup_exception: "Pickup Exception",
  self_pickup: "Self pickup",
  ready_to_pick: "Processing",
  in_transit: "In transit",
  completed: "Delivered",
  rto: "RTO",
  others: "Cancelled",
});

export const DEFAULT_ORDER_TAB_LABEL = "Pending";

const POST_CONFIRM_ORDER_STATUSES = [
  "confirmed",
  "processing",
  "shipped",
  "out_for_delivery",
  "delivered",
  "return_requested",
];

export function isPostConfirmOrderStatus(orderStatus) {
  return POST_CONFIRM_ORDER_STATUSES.includes(
    String(orderStatus || "").toLowerCase()
  );
}

function rowActionEnabled(row, key) {
  const caps = row?.actionCapabilities;
  if (caps && typeof caps === "object" && key in caps) {
    return caps[key] === true;
  }
  return null;
}

export function isAdminOrderRowPending(row) {
  return String(row?.orderStatus || "").toLowerCase() === "pending";
}

export function canAdminBulkConfirmOrderRow(row) {
  if (!isAdminOrderRowPending(row)) return false;
  return row?.canConfirmForFulfillment === true;
}

export function canAdminBulkCancelOrderRow(row) {
  return isAdminOrderRowPending(row);
}

export function canAdminBulkShipNowOrderRow(row) {
  if (!row) return false;
  const fromCaps = rowActionEnabled(row, "shipNow");
  if (fromCaps != null) return fromCaps;
  const st = String(row.orderStatus || "").toLowerCase();
  return st === "confirmed" && !row.hasAwb;
}

export function canAdminBulkSchedulePickupOrderRow(row) {
  if (!row) return false;
  const fromCaps = rowActionEnabled(row, "schedulePickup");
  if (fromCaps != null) return fromCaps;
  const st = String(row.orderStatus || "").toLowerCase();
  return (
    (st === "confirmed" || st === "processing") &&
    row.hasAwb &&
    !row.pickupScheduled
  );
}

function isRowRtoBlocked(row) {
  const st = String(row?.orderStatus || "").toLowerCase();
  if (st === "rto") return true;
  const ps = String(
    row?.providerStatus || row?.shipmentInfo?.providerStatus || ""
  );
  return /\brto\b/i.test(ps) || /return to origin/i.test(ps);
}

function isRowMoneyCaptured(row) {
  const pay = String(row?.paymentStatus || "").toLowerCase();
  return (
    (pay === "paid" || pay === "partially_paid") &&
    Number(row?.amountPaidInr || 0) > 0.01
  );
}

function isRowUnpaidTerminalBlocked(row) {
  const st = String(row?.orderStatus || "").toLowerCase();
  if (st !== "cancelled" && st !== "payment_failed") return false;
  return !isRowMoneyCaptured(row);
}

export function canAdminBulkDownloadManifestOrderRow(row) {
  if (!row) return false;
  if (isRowUnpaidTerminalBlocked(row) || isRowRtoBlocked(row)) return false;
  const fromCaps = rowActionEnabled(row, "downloadManifest");
  if (fromCaps != null) return fromCaps;
  return Boolean(row.hasShipmentId && row.hasAwb);
}

export function canAdminBulkDownloadLabelOrderRow(row) {
  if (!row) return false;
  if (isRowUnpaidTerminalBlocked(row) || isRowRtoBlocked(row)) return false;
  const fromCaps = rowActionEnabled(row, "downloadLabel");
  if (fromCaps != null) return fromCaps;
  return Boolean(row.hasShipmentId && row.hasAwb);
}

export function canAdminBulkSyncShiprocketOrderRow(row) {
  if (!row) return false;
  if (isRowUnpaidTerminalBlocked(row) || isRowRtoBlocked(row)) return false;
  const fromCaps = rowActionEnabled(row, "syncShiprocket");
  if (fromCaps === true) return true;
  return Boolean(row.hasShiprocketOrderId || row.hasShipmentId || row.hasAwb);
}
