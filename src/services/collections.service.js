import api from "@/services/api";
import { COLLECTIONS_DATA } from "@/mock/collections";
import { mockDelay, paginateMockData } from "@/lib/mockHelpers";

const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
  !process.env.NEXT_PUBLIC_API_BASE_URL;

let mockCollections = [...COLLECTIONS_DATA];

export async function getCollections(params = {}) {
  if (USE_MOCK) {
    await mockDelay(400);
    return paginateMockData(mockCollections, params, {
      searchFields: ["name", "description"],
      sortMap: {
        products_desc: (a, b) => b.productCount - a.productCount,
        name_asc: (a, b) => a.name.localeCompare(b.name),
      },
    });
  }
  return api.get("/collections", { params });
}

export async function createCollection(payload) {
  if (USE_MOCK) {
    await mockDelay(350);
    const created = {
      id: `col-${Date.now()}`,
      productCount: 0,
      status: payload.status || "ACTIVE",
      updatedAt: new Date().toISOString().slice(0, 10),
      ...payload,
    };
    mockCollections = [created, ...mockCollections];
    return { data: created };
  }
  return api.post("/collections", payload);
}
