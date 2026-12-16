import api from "@/services/api";
import { PRODUCTS_DATA, PRODUCT_STATS } from "@/mock/products";
import { mockDelay, paginateMockData } from "@/lib/mockHelpers";

const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
  !process.env.NEXT_PUBLIC_API_BASE_URL;

let mockProducts = [...PRODUCTS_DATA];

const SORT_MAP = {
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  stock_asc: (a, b) => a.stock - b.stock,
  name_asc: (a, b) => a.name.localeCompare(b.name),
};

export async function getProducts(params = {}) {
  if (USE_MOCK) {
    await mockDelay(400);
    return paginateMockData(mockProducts, params, {
      searchFields: ["name", "sku", "category"],
      sortMap: SORT_MAP,
    });
  }
  return api.get("/products", { params });
}

export async function getProductStats() {
  if (USE_MOCK) {
    await mockDelay(300);
    return { data: PRODUCT_STATS };
  }
  return api.get("/products/stats");
}

export async function createProduct(payload) {
  if (USE_MOCK) {
    await mockDelay(350);
    const created = {
      id: `prod-${Date.now()}`,
      image: "",
      subtitle: payload.category || "General",
      ...payload,
      price: Number(payload.price) || 0,
      stock: Number(payload.stock) || 0,
      status: Number(payload.stock) > 0 ? payload.status || "ACTIVE" : "OUT-OF-STOCK",
    };
    mockProducts = [created, ...mockProducts];
    return { data: created };
  }
  return api.post("/products", payload);
}

export async function deleteProduct(id) {
  if (USE_MOCK) {
    await mockDelay(350);
    mockProducts = mockProducts.filter((p) => p.id !== id);
    return { success: true };
  }
  return api.delete(`/products/${id}`);
}

export async function updateProduct(id, payload) {
  if (USE_MOCK) {
    await mockDelay(350);
    let updatedProduct = null;
    mockProducts = mockProducts.map((p) => {
      if (p.id !== id) return p;
      const stockNum = Number(payload.stock);
      updatedProduct = {
        ...p,
        ...payload,
        price: Number(payload.price) || 0,
        stock: Number.isNaN(stockNum) ? p.stock : stockNum,
        status:
          stockNum === 0
            ? "OUT-OF-STOCK"
            : payload.status === "OUT-OF-STOCK"
            ? "ACTIVE"
            : payload.status || p.status,
      };
      return updatedProduct;
    });
    return { data: updatedProduct };
  }
  return api.patch(`/products/${id}`, payload);
}
