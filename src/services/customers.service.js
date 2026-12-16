import api from "@/services/api";
import { CUSTOMERS_DATA, CUSTOMER_STATS } from "@/mock/customers";
import { mockDelay, paginateMockData } from "@/lib/mockHelpers";

const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
  !process.env.NEXT_PUBLIC_API_BASE_URL;

export async function getCustomers(params = {}) {
  if (USE_MOCK) {
    await mockDelay(400);
    return paginateMockData(CUSTOMERS_DATA, params, {
      searchFields: ["name", "email", "phone"],
      sortMap: {
        spent_desc: (a, b) => b.totalSpent - a.totalSpent,
        orders_desc: (a, b) => b.ordersCount - a.ordersCount,
        name_asc: (a, b) => a.name.localeCompare(b.name),
      },
    });
  }
  return api.get("/customers", { params });
}

export async function getCustomerStats() {
  if (USE_MOCK) {
    await mockDelay(300);
    return { data: CUSTOMER_STATS };
  }
  return api.get("/customers/stats");
}
