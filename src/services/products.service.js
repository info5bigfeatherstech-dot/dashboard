import api from "@/services/api";
import { PRODUCTS_DATA, PRODUCT_STATS } from "@/mock/products";
import { mockDelay, paginateMockData } from "@/lib/mockHelpers";

const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
  !process.env.NEXT_PUBLIC_API_BASE_URL;

let mockProducts = [...PRODUCTS_DATA];

/**
 * Normalizes both mock products and live backend products (from /products/all,
 * /products/category/:slug, /products/:id) into a consistent storefront shape.
 */
export function normalizeProduct(p) {
  if (!p) return null;
  const v0 = Array.isArray(p.variants) && p.variants.length > 0 ? p.variants[0] : null;
  const variantImages = Array.isArray(v0?.images)
    ? v0.images.map((img) => (typeof img === "string" ? img : img?.url)).filter(Boolean)
    : [];
  const productImages = Array.isArray(p.images)
    ? p.images.map((img) => (typeof img === "string" ? img : img?.url)).filter(Boolean)
    : [];
  const seoImg = p.seo?.og_image ? [p.seo.og_image] : [];
  const images =
    productImages.length > 0
      ? productImages
      : variantImages.length > 0
      ? variantImages
      : p.image
      ? [typeof p.image === "string" ? p.image : p.image?.url].filter(Boolean)
      : seoImg;

  const salePrice = Number(
    v0?.finalPrice ?? v0?.price?.sale ?? v0?.price?.current ?? p.minPrice ?? v0?.price?.base ?? p.price ?? 0
  );
  const mrpPrice = Number(v0?.price?.base ?? p.maxPrice ?? p.mrp ?? salePrice);
  const stockNum = Number(
    v0?.inventory?.quantity ?? v0?.availability?.quantity ?? v0?.stock ?? p.stock ?? (p.inStock === false ? 0 : 10)
  );
  const categoryName =
    typeof p.category === "object" && p.category !== null
      ? p.category.name || "General"
      : p.category || "General";
  const categorySlug =
    typeof p.category === "object" && p.category !== null
      ? p.category.slug || ""
      : "";

  const rawStatus = String(p.status || "").toUpperCase();
  const normalizedStatus =
    rawStatus === "DRAFT"
      ? "DRAFT"
      : stockNum <= 0
      ? "OUT-OF-STOCK"
      : rawStatus === "ACTIVE" || p.inStock !== false
      ? "ACTIVE"
      : "ACTIVE";

  return {
    ...p,
    id: p.slug || p.id || p._id,
    _id: p._id || p.id,
    slug: p.slug || p.id || p._id,
    name: p.name || p.title || "Product",
    subtitle: p.subtitle || p.shortDescription || (p.brand ? `By ${p.brand}` : ""),
    category: categoryName,
    categorySlug,
    price: salePrice,
    mrp: mrpPrice > salePrice ? mrpPrice : Math.round(salePrice * 1.25),
    stock: stockNum,
    status: normalizedStatus,
    image: images[0] || "",
    images,
  };
}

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
  const res = await api.get("/products/all", { params });
  const rawList = Array.isArray(res?.products)
    ? res.products
    : Array.isArray(res?.data)
    ? res.data
    : [];
  const normalized = rawList.map(normalizeProduct).filter(Boolean);
  return { ...res, data: normalized, products: normalized };
}

// Storefront: GET /api/products/all (mirrors offer/src/.../userProductsSlice.js)
export async function getAllStorefrontProducts(filters = {}) {
  if (USE_MOCK) {
    await mockDelay(250);
    const active = mockProducts.filter((p) => p.status !== "DRAFT");
    return {
      success: true,
      products: active,
      data: active,
      total: active.length,
      page: Number(filters.page) || 1,
    };
  }
  const res = await api.get("/products/all", { params: filters });
  const rawList = Array.isArray(res?.products)
    ? res.products
    : Array.isArray(res?.data)
    ? res.data
    : [];
  const normalized = rawList.map(normalizeProduct).filter(Boolean);
  return { ...res, products: normalized, data: normalized };
}

// Storefront: GET /api/products/category/:slug?page=&limit=&tags=
export async function getProductsByCategory({
  slug,
  page = 1,
  limit = 24,
  tags = "",
}) {
  if (USE_MOCK) {
    await mockDelay(200);
    const lower = String(slug || "").toLowerCase();
    const filtered = mockProducts.filter(
      (p) =>
        p.status !== "DRAFT" &&
        (p.category.toLowerCase() === lower ||
          p.category.toLowerCase().replace(/\s*&\s*/g, "-and-") === lower)
    );
    return {
      success: true,
      slug,
      products: filtered,
      data: filtered,
      total: filtered.length,
      page,
    };
  }
  const res = await api.get(`/products/category/${encodeURIComponent(slug)}`, {
    params: { page, limit, ...(tags ? { tags } : {}) },
  });
  const rawList = Array.isArray(res?.products)
    ? res.products
    : Array.isArray(res?.data)
    ? res.data
    : [];
  const normalized = rawList.map(normalizeProduct).filter(Boolean);
  return { ...res, products: normalized, data: normalized };
}

// Storefront: GET /api/products/all?tags=:tag&page=&limit=
export async function getProductsByTag({ tag, page = 1, limit = 12 }) {
  if (USE_MOCK) {
    await mockDelay(200);
    const active = mockProducts.filter((p) => p.status === "ACTIVE").slice(0, limit);
    return {
      success: true,
      tag,
      products: active,
      data: active,
      total: active.length,
      page,
    };
  }
  const res = await api.get("/products/all", {
    params: { tags: tag, page, limit },
  });
  const rawList = Array.isArray(res?.products)
    ? res.products
    : Array.isArray(res?.data)
    ? res.data
    : [];
  const normalized = rawList.map(normalizeProduct).filter(Boolean);
  return { ...res, products: normalized, data: normalized };
}

export async function getProductById(id) {
  if (USE_MOCK) {
    await mockDelay(200);
    const product = mockProducts.find((p) => p.id === id) || null;
    if (!product) throw new Error("Product not found");
    const images =
      Array.isArray(product.images) && product.images.length > 0
        ? product.images
        : product.image
        ? [product.image]
        : [];
    return {
      data: {
        ...product,
        images,
        mrp: product.mrp || Math.round(product.price * 1.25),
        description:
          product.description ||
          `${product.name} — crafted for everyday quality and reliability. ${product.subtitle || ""}`,
        highlights: product.highlights || [
          "Premium build quality & finish",
          "7-day quality check before dispatch",
          "14-day hassle-free returns",
        ],
      },
    };
  }
  const res = await api.get(`/products/${encodeURIComponent(id)}`);
  return { data: normalizeProduct(res.product || res.data || res) };
}

export async function getPublicCoupons() {
  if (USE_MOCK) {
    await mockDelay(150);
    return {
      success: true,
      coupons: [
        {
          code: "FESTIVE15",
          title: "Flat 15% Off",
          description: "Save 15% on orders above ₹1,499",
        },
      ],
    };
  }
  return api.get("/public/coupons");
}

export async function getProductReviews(productId) {
  if (USE_MOCK) {
    await mockDelay(180);
    return {
      success: true,
      summary: { averageRating: 4.8, totalReviews: 3 },
      reviews: [
        {
          id: "rev-1",
          userName: "Aarav S.",
          rating: 5,
          comment: "Superb quality and fast delivery. Looks even better in person.",
          createdAt: "2026-12-10",
        },
        {
          id: "rev-2",
          userName: "Meera K.",
          rating: 5,
          comment: "Packaging was neat and the finish feels genuinely premium.",
          createdAt: "2026-12-04",
        },
        {
          id: "rev-3",
          userName: "Rohan V.",
          rating: 4,
          comment: "Worth the price. Would definitely order again.",
          createdAt: "2026-11-28",
        },
      ],
    };
  }
  return api.get(`/product-reviews/public/${encodeURIComponent(productId)}`);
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


// ── Admin Products APIs (mirrors D:\owb-fe-new\offer) ──────────────────────
const ADMIN_CFG = { authContext: "admin" };

export async function getAdminProducts({
  page = 1,
  limit = 15,
  search = "",
  tags = "",
  includeTagCounts = false,
  status = "all",
  category = "all",
  from,
  to,
} = {}) {
  const trimmedSearch = typeof search === "string" ? search.trim() : "";
  const trimmedTags = typeof tags === "string" ? tags.trim() : "";
  const endpoint =
    status === "active" ? "/admin/products/active" : "/admin/products/all";

  const res = await api.get(endpoint, {
    params: {
      page,
      limit,
      ...(trimmedSearch ? { search: trimmedSearch } : {}),
      ...(trimmedTags ? { tags: trimmedTags } : {}),
      ...(includeTagCounts ? { includeTagCounts: "1" } : {}),
      ...(category && category !== "all" ? { category } : {}),
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
    },
    ...ADMIN_CFG,
  });

  if (status === "inactive" && Array.isArray(res?.products)) {
    const filtered = res.products.filter(
      (p) => String(p?.status || "").toLowerCase() !== "active"
    );
    return { ...res, products: filtered };
  }

  if (status === "archived" && Array.isArray(res?.products)) {
    const filtered = res.products.filter(
      (p) => String(p?.status || "").toLowerCase() === "archived"
    );
    return { ...res, products: filtered };
  }

  if (Array.isArray(res?.products)) {
    const filtered = res.products.filter(
      (p) => String(p?.status || "").toLowerCase() !== "archived"
    );
    return { ...res, products: filtered };
  }

  return res;
}

export async function getAdminLowStockProducts({ page = 1, limit = 20 } = {}) {
  return api.get("/admin/products/low-stock", {
    params: { page, limit },
    ...ADMIN_CFG,
  });
}

export async function getAdminActiveProductsCount() {
  return api.get("/admin/products/active", {
    params: { page: 1, limit: 1 },
    ...ADMIN_CFG,
  });
}

export async function toggleAdminProductFeatured(slug, isFeatured) {
  return api.put(
    `/admin/products/${encodeURIComponent(String(slug))}`,
    { isFeatured: !isFeatured },
    ADMIN_CFG
  );
}

export async function changeAdminProductStatus(slug, status) {
  return api.put(
    `/admin/products/${encodeURIComponent(String(slug))}`,
    { status },
    ADMIN_CFG
  );
}

export async function softDeleteAdminProduct(slug) {
  return api.delete(
    `/admin/products/${encodeURIComponent(String(slug))}`,
    ADMIN_CFG
  );
}

export async function createAdminProduct(formData) {
  return api.post("/admin/products", formData, ADMIN_CFG);
}

export async function updateAdminProduct(slug, formData) {
  return api.put(
    `/admin/products/${encodeURIComponent(String(slug))}`,
    formData,
    ADMIN_CFG
  );
}

export async function bulkUpdateAdminProductStatus({ slugs, status }) {
  return api.patch(
    "/admin/products/bulk-status",
    { slugs, status },
    ADMIN_CFG
  );
}

export async function bulkUpdateAdminProductFlags({ slugs, flagType, value }) {
  return api.put(
    "/admin/products/updateFlags",
    { slugs, flagType, value: Boolean(value) },
    ADMIN_CFG
  );
}

export async function previewAdminBulkCsv(csvFile) {
  const fd = new FormData();
  fd.append("csvFile", csvFile);
  return api.post("/admin/products/preview-csv", fd, {
    ...ADMIN_CFG,
    timeout: 60000,
  });
}

export async function importAdminBulkWithUrls(csvFile) {
  const fd = new FormData();
  fd.append("csvFile", csvFile);
  fd.append("imageMode", "url");
  return api.post("/admin/products/import-csv", fd, {
    ...ADMIN_CFG,
    timeout: 600000,
  });
}

export async function importAdminBulkWithZip(csvFile, zipFile) {
  const fd = new FormData();
  fd.append("csvFile", csvFile);
  fd.append("imagesZip", zipFile);
  fd.append("imageMode", "zip");
  return api.post("/admin/products/bulk-new-products", fd, {
    ...ADMIN_CFG,
    timeout: 600000,
  });
}

export async function getAdminArchivedProducts({ page = 1, limit = 20 } = {}) {
  return api.get("/admin/products/archived", {
    params: { page, limit },
    ...ADMIN_CFG,
  });
}

export async function restoreAdminArchivedProduct(slug) {
  return api.patch(
    `/admin/products/restore/${encodeURIComponent(String(slug))}`,
    {},
    ADMIN_CFG
  );
}

export async function hardDeleteAdminArchivedProduct(slug) {
  return api.delete(
    `/admin/products/hard/${encodeURIComponent(String(slug))}`,
    ADMIN_CFG
  );
}

export async function bulkRestoreAdminArchivedProducts(slugs) {
  return api.patch("/admin/products/bulk-restore", { slugs }, ADMIN_CFG);
}

export async function bulkHardDeleteAdminArchivedProducts(slugs) {
  return api.delete("/admin/products/bulk-hard-delete", {
    data: { slugs },
    ...ADMIN_CFG,
  });
}
