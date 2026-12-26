import api, {
  AUTH_CONTEXT_USER,
  USE_MOCK,
  getAccessToken,
} from "@/services/api";
import { useCustomerAuthStore } from "@/store/useCustomerAuthStore";
import { normalizeProduct } from "@/services/products.service";
import { WISHLIST_ITEMS, WISHLIST_STATS } from "@/mock/wishlist";
import { mockDelay, paginateMockData } from "@/lib/mockHelpers";

const MOCK_CUSTOMER_WISHLIST_KEY = "digiventurex_mock_wishlist";

function isLocalWishlistOnly() {
  if (USE_MOCK) return true;
  if (typeof window === "undefined") return true;
  return (
    !getAccessToken(AUTH_CONTEXT_USER) &&
    !useCustomerAuthStore.getState().isAuthenticated
  );
}

function readLocalWishlistSlugs() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MOCK_CUSTOMER_WISHLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalWishlistSlugs(slugs) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      MOCK_CUSTOMER_WISHLIST_KEY,
      JSON.stringify(slugs)
    );
  } catch {
    // ignore
  }
}

const SORT_MAP = {
  wishlisted_desc: (a, b) => b.wishlistedBy - a.wishlistedBy,
  wishlisted_asc: (a, b) => a.wishlistedBy - b.wishlistedBy,
  conversion_desc: (a, b) => b.convertedRate - a.convertedRate,
  avg_time_asc: (a, b) => a.avgTimeDays - b.avgTimeDays,
};

export async function getWishlist(params = {}) {
  if (USE_MOCK) {
    await mockDelay(400);
    return paginateMockData(WISHLIST_ITEMS, params, {
      searchFields: ["name", "subtitle"],
      sortMap: SORT_MAP,
    });
  }
  return api.get("/wishlist", { params });
}

export async function getWishlistStats() {
  if (USE_MOCK) {
    await mockDelay(300);
    return { data: WISHLIST_STATS };
  }
  return api.get("/wishlist/stats");
}

// ── Customer Wishlist API (mirrors offer/src/.../userWishlistSlice.js) ────────

// GET /api/wishlist
export async function fetchCustomerWishlistApi() {
  if (isLocalWishlistOnly()) {
    await mockDelay(100);
    const slugs = readLocalWishlistSlugs();
    return {
      success: true,
      isLocal: true,
      slugs,
      products: [],
    };
  }
  try {
    const res = await api.get("/wishlist");
    const rawProducts = Array.isArray(res?.wishlist?.products)
      ? res.wishlist.products
      : [];
    const products = rawProducts
      .map((entry) =>
        normalizeProduct(entry?.product || entry?.productId || entry)
      )
      .filter(Boolean);
    return {
      ...res,
      isLocal: false,
      slugs: products.map((p) => p.slug || p.id),
      products,
    };
  } catch {
    const slugs = readLocalWishlistSlugs();
    return {
      success: true,
      isLocal: true,
      slugs,
      products: [],
    };
  }
}

// POST /api/wishlist/add
export async function addToWishlistApi({ productSlug, variantId }) {
  if (isLocalWishlistOnly()) {
    await mockDelay(80);
    const slugs = readLocalWishlistSlugs();
    const next = slugs.includes(productSlug) ? slugs : [...slugs, productSlug];
    writeLocalWishlistSlugs(next);
    return { success: true, isLocal: true, slugs: next };
  }
  try {
    return await api.post("/wishlist/add", { productSlug, variantId });
  } catch {
    const slugs = readLocalWishlistSlugs();
    const next = slugs.includes(productSlug) ? slugs : [...slugs, productSlug];
    writeLocalWishlistSlugs(next);
    return { success: true, isLocal: true, slugs: next };
  }
}

// DELETE /api/wishlist/remove/:productSlug
export async function removeFromWishlistApi({ productSlug }) {
  if (isLocalWishlistOnly()) {
    await mockDelay(80);
    const next = readLocalWishlistSlugs().filter((s) => s !== productSlug);
    writeLocalWishlistSlugs(next);
    return { success: true, isLocal: true, slugs: next };
  }
  try {
    return await api.delete(`/wishlist/remove/${encodeURIComponent(productSlug)}`);
  } catch {
    const next = readLocalWishlistSlugs().filter((s) => s !== productSlug);
    writeLocalWishlistSlugs(next);
    return { success: true, isLocal: true, slugs: next };
  }
}

// POST /api/wishlist/merge
export async function mergeWishlistApi({ slugs }) {
  if (isLocalWishlistOnly()) {
    await mockDelay(80);
    const current = readLocalWishlistSlugs();
    const merged = Array.from(new Set([...current, ...(slugs || [])]));
    writeLocalWishlistSlugs(merged);
    return { success: true, slugs: merged };
  }
  return api.post("/wishlist/merge", { slugs });
}
