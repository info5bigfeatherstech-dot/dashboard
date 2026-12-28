"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAdminOrdersSummary,
  getAdminOrdersList,
  adminAutoSyncOrderStatuses,
  getAdminOrderDetail,
  getAdminOrderTracking,
  getAdminPickupCalendar,
  getAdminAddressIntelligence,
  adminBulkApprovalConfirm,
  adminBulkApprovalCancel,
  adminFulfillmentEnsureShipment,
  adminFulfillmentAssignShip,
  adminFulfillmentSchedulePickup,
  adminFulfillmentManifest,
  adminFulfillmentSyncShiprocket,
  adminFulfillmentCancelShipment,
  adminFulfillmentSelfPickup,
  adminFulfillmentRetryPickup,
  adminFulfillmentReassignCourier,
  adminBulkFulfillmentShipNow,
  adminBulkFulfillmentSchedulePickup,
  adminBulkFulfillmentSyncShiprocket,
  adminPreviewPendingOrderEdit,
  adminApplyPendingOrderEdit,
  adminPreviewPendingAddressEdit,
  adminApplyPendingAddressEdit,
} from "@/services/orders.service";

export const orderKeys = {
  all: ["admin-orders"],
  summary: (params) => ["admin-orders", "summary", params],
  list: (params) => ["admin-orders", "list", params],
  detail: (id) => ["admin-orders", "detail", id],
  tracking: (id) => ["admin-orders", "tracking", id],
  pickupCalendar: (params) => ["admin-orders", "pickup-calendar", params],
  addressIntel: (id) => ["admin-orders", "address-intel", id],
};

export function useAdminOrdersSummary(params = {}) {
  return useQuery({
    queryKey: orderKeys.summary(params),
    queryFn: () => getAdminOrdersSummary(params),
    placeholderData: (prev) => prev,
  });
}

export function useAdminOrdersList(params = {}) {
  return useQuery({
    queryKey: orderKeys.list(params),
    queryFn: () => getAdminOrdersList(params),
    placeholderData: (prev) => prev,
  });
}

// Backward-compatible alias for other admin pages (e.g., admin/home)
export const useOrders = useAdminOrdersList;

export function useAdminAutoSyncOrderStatuses() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminAutoSyncOrderStatuses,
    onSuccess: (res) => {
      if ((res?.data?.summary?.synced ?? 0) > 0) {
        qc.invalidateQueries({ queryKey: orderKeys.all });
      }
    },
  });
}

export function useAdminOrderDetail(orderId) {
  return useQuery({
    queryKey: orderKeys.detail(orderId),
    queryFn: () => getAdminOrderDetail(orderId),
    enabled: Boolean(orderId),
  });
}

export function useAdminOrderTracking(orderId, enabled = true) {
  return useQuery({
    queryKey: orderKeys.tracking(orderId),
    queryFn: () => getAdminOrderTracking(orderId),
    enabled: Boolean(orderId) && enabled,
    refetchInterval: enabled && orderId ? 30000 : false,
  });
}

export function useAdminPickupCalendar(params = {}, enabled = true) {
  return useQuery({
    queryKey: orderKeys.pickupCalendar(params),
    queryFn: () => getAdminPickupCalendar(params),
    enabled,
  });
}

export function useAdminAddressIntelligence(orderId, enabled = true) {
  return useQuery({
    queryKey: orderKeys.addressIntel(orderId),
    queryFn: () => getAdminAddressIntelligence({ orderId }),
    enabled: Boolean(orderId) && enabled,
  });
}

function useOrderMutation(mutationFn, getOrderId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (_res, variables) => {
      qc.invalidateQueries({ queryKey: ["admin-orders", "list"] });
      qc.invalidateQueries({ queryKey: ["admin-orders", "summary"] });
      const id = getOrderId ? getOrderId(variables) : null;
      if (id) {
        qc.invalidateQueries({ queryKey: orderKeys.detail(id) });
        qc.invalidateQueries({ queryKey: orderKeys.tracking(id) });
        qc.invalidateQueries({ queryKey: orderKeys.addressIntel(id) });
      } else {
        qc.invalidateQueries({ queryKey: orderKeys.all });
      }
    },
  });
}

export function useAdminBulkConfirm() {
  return useOrderMutation(adminBulkApprovalConfirm);
}

export function useAdminBulkCancel() {
  return useOrderMutation(adminBulkApprovalCancel);
}

export function useAdminEnsureShipment() {
  return useOrderMutation(adminFulfillmentEnsureShipment, (id) => id);
}

export function useAdminAssignShip() {
  return useOrderMutation(adminFulfillmentAssignShip, (v) => v?.orderId);
}

export function useAdminSchedulePickup() {
  return useOrderMutation(adminFulfillmentSchedulePickup, (v) => v?.orderId);
}

export function useAdminGenerateManifest() {
  return useOrderMutation(adminFulfillmentManifest, (id) => id);
}

export function useAdminSyncShiprocket() {
  return useOrderMutation(adminFulfillmentSyncShiprocket, (id) => id);
}

export function useAdminCancelShipment() {
  return useOrderMutation(adminFulfillmentCancelShipment, (id) => id);
}

export function useAdminSelfPickup() {
  return useOrderMutation(adminFulfillmentSelfPickup, (v) => v?.orderId);
}

export function useAdminRetryPickup() {
  return useOrderMutation(adminFulfillmentRetryPickup, (id) => id);
}

export function useAdminReassignCourier() {
  return useOrderMutation(adminFulfillmentReassignCourier, (v) => v?.orderId);
}

export function useAdminBulkShipNow() {
  return useOrderMutation(adminBulkFulfillmentShipNow);
}

export function useAdminBulkSchedulePickup() {
  return useOrderMutation(adminBulkFulfillmentSchedulePickup);
}

export function useAdminBulkSyncShiprocket() {
  return useOrderMutation(adminBulkFulfillmentSyncShiprocket);
}

export function useAdminPreviewPendingOrderEdit() {
  return useMutation({ mutationFn: adminPreviewPendingOrderEdit });
}

export function useAdminApplyPendingOrderEdit() {
  return useOrderMutation(adminApplyPendingOrderEdit, (v) => v?.orderId);
}

export function useAdminPreviewPendingAddressEdit() {
  return useMutation({ mutationFn: adminPreviewPendingAddressEdit });
}

export function useAdminApplyPendingAddressEdit() {
  return useOrderMutation(adminApplyPendingAddressEdit, (v) => v?.orderId);
}
