import api from "@/services/api";
import { WISHLIST_ITEMS, WISHLIST_STATS } from "@/mock/wishlist";
import { mockDelay, paginateMockData } from "@/lib/mockHelpers";

const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
  !process.env.NEXT_PUBLIC_API_BASE_URL;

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
