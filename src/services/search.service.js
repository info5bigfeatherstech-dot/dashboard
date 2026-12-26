import api, { USE_MOCK } from "@/services/api";
import { normalizeProduct } from "@/services/products.service";
import { PRODUCTS_DATA } from "@/mock/products";
import { mockDelay } from "@/lib/mockHelpers";

export async function searchProducts({ q, page = 1, limit = 20 }) {
  const query = String(q || "").trim();
  if (!query) {
    return { products: [], total: 0, page: 1, limit, hasMore: false };
  }

  if (USE_MOCK) {
    await mockDelay(180);
    const lower = query.toLowerCase();
    const matches = PRODUCTS_DATA.filter(
      (p) =>
        p.status !== "DRAFT" &&
        (p.name.toLowerCase().includes(lower) ||
          p.subtitle?.toLowerCase().includes(lower) ||
          p.category.toLowerCase().includes(lower) ||
          p.sku?.toLowerCase().includes(lower))
    );
    const start = (page - 1) * limit;
    const paged = matches.slice(start, start + limit);
    return {
      products: paged,
      total: matches.length,
      page,
      limit,
      hasMore: start + paged.length < matches.length,
    };
  }

  const res = await api.get("/products/search", {
    params: { q: query, page, limit },
  });
  const normalized = (res.products || []).map(normalizeProduct).filter(Boolean);
  return {
    products: normalized,
    total: res.total || normalized.length,
    page: res.page || page,
    limit: res.limit || limit,
    hasMore: (res.page || 1) * (res.limit || limit) < (res.total || 0),
  };
}
