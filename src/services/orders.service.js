import api, { AUTH_CONTEXT_ADMIN } from "@/services/api";

const ADMIN_CFG = { authContext: AUTH_CONTEXT_ADMIN };

/**
 * Download a binary/blob response from an admin endpoint.
 * Note: api response interceptor returns `response.data` directly.
 */
async function downloadBlobRequest(config, defaultFilename) {
  const blob = await api({
    ...config,
    ...ADMIN_CFG,
    responseType: "blob",
  });

  if (blob instanceof Blob && blob.type.includes("application/json")) {
    const text = await blob.text();
    let msg = "Download failed.";
    try {
      const j = JSON.parse(text);
      if (j?.message) msg = j.message;
    } catch {
      msg = text.slice(0, 300) || msg;
    }
    throw new Error(msg);
  }

  let filename = defaultFilename;
  const ct = blob instanceof Blob ? blob.type : "";
  if (/^image\//i.test(ct) && /\.pdf$/i.test(filename)) {
    const ext = /jpeg|jpg/i.test(ct)
      ? "jpg"
      : /webp/i.test(ct)
      ? "webp"
      : "png";
    filename = filename.replace(/\.pdf$/i, `.${ext}`);
  } else if ((ct === "application/pdf" || !ct) && !/\.[a-z0-9]+$/i.test(filename)) {
    filename = `${filename}.pdf`;
  }

  const finalBlob =
    blob instanceof Blob
      ? blob
      : new Blob([blob], { type: "application/octet-stream" });
  const url = URL.createObjectURL(finalBlob);
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }
}

export async function getAdminOrdersSummary(params = {}) {
  return api.get("/admin/orders/summary", { params, ...ADMIN_CFG });
}

export async function getAdminOrdersList(params = {}) {
  return api.get("/admin/orders", {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      sortBy: params.sortBy ?? "createdAt",
      sortOrder: params.sortOrder ?? "desc",
      ...(params.bucket && params.bucket !== "all"
        ? { bucket: params.bucket }
        : {}),
      ...(params.search && String(params.search).trim()
        ? { search: String(params.search).trim() }
        : {}),
      ...(params.from ? { from: params.from } : {}),
      ...(params.to ? { to: params.to } : {}),
      ...(params.rangePreset ? { rangePreset: params.rangePreset } : {}),
    },
    ...ADMIN_CFG,
  });
}

export async function adminAutoSyncOrderStatuses(params = {}) {
  return api.post("/admin/orders/auto-sync-statuses", null, {
    params,
    ...ADMIN_CFG,
  });
}

export async function getAdminOrderDetail(orderId) {
  return api.get(`/orders/items/${encodeURIComponent(String(orderId))}`, ADMIN_CFG);
}

export async function getAdminOrderTracking(orderId) {
  return api.get(
    `/orders/items/${encodeURIComponent(String(orderId))}/track`,
    ADMIN_CFG
  );
}

export async function adminBulkApprovalConfirm({ orderIds, concurrency }) {
  return api.post(
    "/orders/admin/items/bulk-approval/confirm",
    {
      orderIds,
      ...(concurrency != null && concurrency !== "" ? { concurrency } : {}),
    },
    ADMIN_CFG
  );
}

export async function adminBulkApprovalCancel({ orderIds, concurrency }) {
  return api.post(
    "/orders/admin/items/bulk-approval/cancel",
    {
      orderIds,
      ...(concurrency != null && concurrency !== "" ? { concurrency } : {}),
    },
    ADMIN_CFG
  );
}

export async function adminFulfillmentEnsureShipment(orderId) {
  return api.post(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/fulfillment/ensure-shipment`,
    null,
    ADMIN_CFG
  );
}

export async function adminFulfillmentAssignShip({
  orderId,
  courierId,
  confirmSubstitute,
}) {
  return api.post(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/fulfillment/assign-ship`,
    {
      ...(courierId != null ? { courierId } : {}),
      ...(confirmSubstitute ? { confirmSubstitute: true } : {}),
    },
    ADMIN_CFG
  );
}

export async function getAdminPickupCalendar(params = {}) {
  return api.get("/orders/admin/fulfillment/pickup-calendar", {
    params: {
      ...(params.daysAhead != null ? { daysAhead: params.daysAhead } : {}),
      ...(params.refresh ? { refresh: "1" } : {}),
    },
    ...ADMIN_CFG,
  });
}

export async function adminFulfillmentSchedulePickup({ orderId, pickupDate }) {
  return api.post(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/fulfillment/schedule-pickup`,
    { pickupDate },
    ADMIN_CFG
  );
}

export async function adminFulfillmentManifest(orderId) {
  return api.post(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/fulfillment/manifest`,
    null,
    ADMIN_CFG
  );
}

export async function adminFulfillmentSyncShiprocket(orderId) {
  return api.post(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/fulfillment/sync-shiprocket`,
    null,
    ADMIN_CFG
  );
}

export async function adminFulfillmentCancelShipment(orderId) {
  return api.post(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/fulfillment/cancel-shipment`,
    null,
    ADMIN_CFG
  );
}

export async function adminFulfillmentSelfPickup({ orderId, note } = {}) {
  return api.post(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/fulfillment/self-pickup`,
    note ? { note } : {},
    ADMIN_CFG
  );
}

export async function adminFulfillmentRetryPickup(orderId) {
  return api.post(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/fulfillment/retry-pickup`,
    null,
    ADMIN_CFG
  );
}

export async function adminFulfillmentReassignCourier({
  orderId,
  courierId,
  confirmSuggested,
}) {
  return api.post(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/fulfillment/reassign-courier`,
    {
      ...(courierId != null ? { courierId: Number(courierId) } : {}),
      ...(confirmSuggested ? { confirmSuggested: true } : {}),
    },
    ADMIN_CFG
  );
}

export async function adminBulkFulfillmentShipNow({
  orderIds,
  concurrency,
  courierId,
}) {
  return api.post(
    "/orders/admin/items/bulk-fulfillment/ship-now",
    {
      orderIds,
      ...(concurrency != null && concurrency !== "" ? { concurrency } : {}),
      ...(courierId != null && courierId !== "" ? { courierId } : {}),
    },
    ADMIN_CFG
  );
}

export async function adminBulkFulfillmentSchedulePickup({
  orderIds,
  pickupDate,
  concurrency,
}) {
  return api.post(
    "/orders/admin/items/bulk-fulfillment/schedule-pickup",
    {
      orderIds,
      pickupDate,
      ...(concurrency != null && concurrency !== "" ? { concurrency } : {}),
    },
    ADMIN_CFG
  );
}

export async function adminBulkFulfillmentSyncShiprocket({
  orderIds,
  concurrency,
}) {
  return api.post(
    "/orders/admin/items/bulk-fulfillment/sync-shiprocket",
    {
      orderIds,
      ...(concurrency != null && concurrency !== "" ? { concurrency } : {}),
    },
    ADMIN_CFG
  );
}

export async function adminPreviewPendingOrderEdit({ orderId, itemUpdates }) {
  return api.post(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/edit-pending/preview`,
    { itemUpdates },
    ADMIN_CFG
  );
}

export async function adminApplyPendingOrderEdit({ orderId, itemUpdates }) {
  return api.post(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/edit-pending`,
    { itemUpdates },
    ADMIN_CFG
  );
}

export async function getAdminAddressIntelligence({ orderId, refresh } = {}) {
  return api.get(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/address-intelligence`,
    {
      params: refresh ? { refresh: 1 } : undefined,
      ...ADMIN_CFG,
    }
  );
}

export async function adminPreviewPendingAddressEdit({
  orderId,
  addressPatch,
  alsoUpdateSavedAddress,
}) {
  return api.post(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/edit-pending-address/preview`,
    {
      addressPatch,
      alsoUpdateSavedAddress: Boolean(alsoUpdateSavedAddress),
    },
    ADMIN_CFG
  );
}

export async function adminApplyPendingAddressEdit({
  orderId,
  addressPatch,
  alsoUpdateSavedAddress,
}) {
  return api.post(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/edit-pending-address`,
    {
      addressPatch,
      alsoUpdateSavedAddress: Boolean(alsoUpdateSavedAddress),
    },
    ADMIN_CFG
  );
}

export async function downloadOrderManifestFile(orderId) {
  return downloadBlobRequest(
    {
      url: `/orders/admin/items/${encodeURIComponent(String(orderId))}/fulfillment/manifest-file`,
      method: "GET",
    },
    `manifest-${orderId}.pdf`
  );
}

export async function downloadOrderLabelFile(
  orderId,
  { labelSource = "custom", shippingProvider = "shiprocket" } = {}
) {
  const safeId = String(orderId).replace(/[^\w.-]+/g, "_").slice(0, 80);
  const defaultName =
    labelSource === "custom"
      ? `Shipping-label-${safeId}.pdf`
      : shippingProvider === "shipmozo"
      ? `Shipmozo-label-${safeId}.pdf`
      : `Shiprocket-label-${safeId}.pdf`;
  return downloadBlobRequest(
    {
      url: `/orders/admin/items/${encodeURIComponent(String(orderId))}/fulfillment/shipping-label-file`,
      method: "GET",
      params: { labelSource },
    },
    defaultName
  );
}

export async function openOrderTaxInvoice(orderId) {
  const htmlBlob = await api.get(
    `/orders/admin/items/${encodeURIComponent(String(orderId))}/invoice-html`,
    { ...ADMIN_CFG, responseType: "blob" }
  );
  const blob =
    htmlBlob instanceof Blob
      ? new Blob([htmlBlob], { type: "text/html" })
      : new Blob([String(htmlBlob)], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(url), 120000);
}

export async function downloadBulkManifestsZip(orderIds) {
  return downloadBlobRequest(
    {
      url: "/orders/admin/items/bulk-fulfillment/manifests-zip",
      method: "POST",
      data: { orderIds },
    },
    "manifests.zip"
  );
}

export async function downloadBulkLabelsZip(orderIds, labelSource = "custom") {
  return downloadBlobRequest(
    {
      url: "/orders/admin/items/bulk-fulfillment/labels-zip",
      method: "POST",
      data: { orderIds, labelSource },
    },
    "shipping-labels.zip"
  );
}

export async function downloadBulkTaxInvoicesZip(orderIds) {
  return downloadBlobRequest(
    {
      url: "/orders/admin/items/bulk-tax-invoices-zip",
      method: "POST",
      data: { orderIds },
    },
    "tax-invoices.zip"
  );
}

export async function downloadOrdersReport(params = {}) {
  return downloadBlobRequest(
    {
      url: "/admin/orders/report",
      method: "GET",
      params,
    },
    "orders-report.csv"
  );
}
