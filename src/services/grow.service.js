import api, { AUTH_CONTEXT_ADMIN } from "@/services/api";

const ADMIN_CFG = { authContext: AUTH_CONTEXT_ADMIN };

// ── Coupons ────────────────────────────────────────────────────────────────
export async function getAdminCoupons({
  page = 1,
  limit = 10,
  status = "all",
  search = "",
} = {}) {
  return api.get("/admin/coupons", {
    params: {
      page,
      limit,
      ...(status && status !== "all" ? { status } : {}),
      ...(search && String(search).trim() ? { search: String(search).trim() } : {}),
    },
    ...ADMIN_CFG,
  });
}

export async function createAdminCoupon(data) {
  return api.post("/admin/coupons", data, ADMIN_CFG);
}

export async function updateAdminCoupon({ id, ...data }) {
  return api.put(`/admin/coupons/${encodeURIComponent(String(id))}`, data, ADMIN_CFG);
}

export async function deleteAdminCoupon(id) {
  return api.delete(`/admin/coupons/${encodeURIComponent(String(id))}`, ADMIN_CFG);
}

export async function toggleAdminCouponStatus(id) {
  return api.patch(
    `/admin/coupons/${encodeURIComponent(String(id))}/toggle`,
    {},
    ADMIN_CFG
  );
}

// ── Google / SEO Analytics ─────────────────────────────────────────────────
export async function getSeoOverview() {
  return api.get("/admin/seo-analytics/overview", ADMIN_CFG);
}

export async function getSeoTraffic(range = "7d") {
  return api.get("/admin/seo-analytics/traffic", {
    params: { range },
    ...ADMIN_CFG,
  });
}

export async function getSeoDevices() {
  return api.get("/admin/seo-analytics/devices", ADMIN_CFG);
}

export async function getSeoSources() {
  return api.get("/admin/seo-analytics/sources", ADMIN_CFG);
}

export async function getSeoLocations() {
  return api.get("/admin/seo-analytics/locations", ADMIN_CFG);
}

