import api from "@/services/api";
import { REVIEWS_DATA, REVIEW_STATS } from "@/mock/reviews";
import { mockDelay, paginateMockData } from "@/lib/mockHelpers";

const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
  !process.env.NEXT_PUBLIC_API_BASE_URL;

let mockReviews = [...REVIEWS_DATA];

export async function getReviews(params = {}) {
  if (USE_MOCK) {
    await mockDelay(400);
    return paginateMockData(mockReviews, params, {
      searchFields: ["productName", "customerName", "comment"],
      sortMap: {
        rating_desc: (a, b) => b.rating - a.rating,
        rating_asc: (a, b) => a.rating - b.rating,
        date_desc: (a, b) => b.date.localeCompare(a.date),
      },
    });
  }
  return api.get("/reviews", { params });
}

export async function getReviewStats() {
  if (USE_MOCK) {
    await mockDelay(300);
    return { data: REVIEW_STATS };
  }
  return api.get("/reviews/stats");
}

export async function updateReviewStatus({ id, status }) {
  if (USE_MOCK) {
    await mockDelay(300);
    mockReviews = mockReviews.map((r) => (r.id === id ? { ...r, status } : r));
    return { data: { id, status } };
  }
  return api.patch(`/reviews/${id}`, { status });
}
