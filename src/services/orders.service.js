import api from "@/services/api";
import { ORDERS_DATA, ORDER_STATS } from "@/mock/orders";
import { mockDelay, paginateMockData } from "@/lib/mockHelpers";

const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
  !process.env.NEXT_PUBLIC_API_BASE_URL;

let mockOrders = [...ORDERS_DATA];

export async function getOrders(params = {}) {
  if (USE_MOCK) {
    await mockDelay(400);
    return paginateMockData(mockOrders, params, {
      searchFields: ["id", "customerName", "customerEmail"],
      sortMap: {
        total_desc: (a, b) => b.total - a.total,
        total_asc: (a, b) => a.total - b.total,
        date_desc: (a, b) => b.date.localeCompare(a.date),
      },
    });
  }
  return api.get("/orders", { params });
}

export async function getOrderStats() {
  if (USE_MOCK) {
    await mockDelay(300);
    return { data: ORDER_STATS };
  }
  return api.get("/orders/stats");
}

export async function getOrderById(orderId) {
  if (USE_MOCK) {
    await mockDelay(300);
    const found = mockOrders.find((o) => o.id === orderId);
    if (!found) {
      throw new Error(`Order ${orderId} not found.`);
    }
    return { data: found };
  }
  return api.get(`/orders/${orderId}`);
}

export async function confirmOrder(orderId) {
  if (USE_MOCK) {
    await mockDelay(300);
    let updatedOrder = null;
    mockOrders = mockOrders.map((order) => {
      if (order.id !== orderId) return order;
      updatedOrder = {
        ...order,
        fulfillmentStatus: "CONFIRMED",
        timeline: [
          ...(order.timeline || []),
          { label: "Order confirmed by store", time: "Just now", done: true },
        ],
      };
      return updatedOrder;
    });
    return { data: updatedOrder };
  }
  return api.post(`/orders/${orderId}/confirm`);
}

export async function updateOrderDetails(orderId, payload) {
  if (USE_MOCK) {
    await mockDelay(300);
    let updatedOrder = null;
    mockOrders = mockOrders.map((order) => {
      if (order.id !== orderId) return order;
      updatedOrder = {
        ...order,
        ...payload,
      };
      return updatedOrder;
    });
    return { data: updatedOrder };
  }
  return api.patch(`/orders/${orderId}`, payload);
}
