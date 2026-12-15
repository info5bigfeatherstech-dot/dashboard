import api from "@/services/api";
import { ORDERS_DATA, ORDER_STATS } from "@/mock/orders";
import { mockDelay, paginateMockData } from "@/lib/mockHelpers";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export async function getOrders(params = {}) {
  if (USE_MOCK) {
    await mockDelay(400);
    return paginateMockData(ORDERS_DATA, params, {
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
