import api, { USE_MOCK } from "@/services/api";
import { mockDelay } from "@/lib/mockHelpers";

const MOCK_CATEGORIES = [
  {
    _id: "cat-1",
    name: "Apparel",
    slug: "apparel",
    count: "42+ Items",
    image:
      "",
  },
  {
    _id: "cat-2",
    name: "Home & Living",
    slug: "home-and-living",
    count: "28+ Items",
    image:
      "",
  },
  {
    _id: "cat-3",
    name: "Electronics",
    slug: "electronics",
    count: "19+ Items",
    image:
      "",
  },
  {
    _id: "cat-4",
    name: "Accessories",
    slug: "accessories",
    count: "34+ Items",
    image:
      "",
  },
  {
    _id: "cat-5",
    name: "Footwear",
    slug: "footwear",
    count: "16+ Items",
    image:
      "",
  },
];

function normalizeCategory(c) {
  if (!c) return null;
  const cardUrl = typeof c.cardImage === "string" ? c.cardImage : c.cardImage?.url;
  const imgUrl = typeof c.image === "string" ? c.image : c.image?.url;
  return {
    ...c,
    _id: c._id || c.id || c.slug,
    name: c.name || "Category",
    slug: c.slug || c._id,
    image: cardUrl || imgUrl || "",
  };
}

// GET /api/categories/categories
export async function getAllCategories() {
  if (USE_MOCK) {
    await mockDelay(200);
    return {
      success: true,
      categories: MOCK_CATEGORIES,
      hierarchicalCategories: MOCK_CATEGORIES,
      totalCategories: MOCK_CATEGORIES.length,
    };
  }
  const res = await api.get("/categories/categories");
  const list = Array.isArray(res?.categories)
    ? res.categories.map(normalizeCategory).filter(Boolean)
    : [];
  return { ...res, categories: list };
}

// GET /api/categories/categories/:id
export async function getCategoryById(id) {
  if (USE_MOCK) {
    await mockDelay(150);
    const cat = MOCK_CATEGORIES.find((c) => c._id === id) || null;
    if (!cat) throw new Error("Category not found");
    return { success: true, category: cat };
  }
  return api.get(`/categories/categories/${encodeURIComponent(id)}`);
}

// GET /api/products/category/:slug?page=1&limit=1
export async function getCategoryBySlug(slug) {
  if (USE_MOCK) {
    await mockDelay(150);
    const lower = String(slug || "").toLowerCase();
    const cat =
      MOCK_CATEGORIES.find(
        (c) => c.slug === lower || c.name.toLowerCase() === lower
      ) || null;
    return { success: true, category: cat };
  }
  const res = await api.get(`/products/category/${encodeURIComponent(slug)}`, {
    params: { page: 1, limit: 1 },
  });
  return { success: true, category: res.category || null };
}

// ── Admin Categories APIs (for /admin/catalog/collections) ─────────────────
const ADMIN_CFG = { authContext: "admin" };

export async function getAdminCategories() {
  return api.get("/categories/admin/categories", ADMIN_CFG);
}

export async function createAdminCategory(formData) {
  return api.post("/categories/admin/categories", formData, ADMIN_CFG);
}

export async function updateAdminCategory(id, formData) {
  return api.put(
    `/categories/admin/categories/${encodeURIComponent(String(id))}`,
    formData,
    ADMIN_CFG
  );
}

export async function deleteAdminCategory(id) {
  return api.delete(
    `/categories/admin/categories/${encodeURIComponent(String(id))}`,
    ADMIN_CFG
  );
}

export async function toggleAdminCategoryVisibility(id, isHidden) {
  return api.patch(
    `/categories/admin/categories/${encodeURIComponent(String(id))}/toggle-visibility`,
    { isHidden },
    ADMIN_CFG
  );
}

export async function reorderAdminCategories(orderedCategories) {
  const payload = {
    categories: orderedCategories.map((cat, index) => ({
      id: cat._id || cat.id,
      displayOrder: index,
    })),
  };
  return api.post("/categories/admin/categories/reorder", payload, ADMIN_CFG);
}
