import api from "@/services/api";
import {
  HOME_OVERVIEW,
  GROW_DATA,
  UTILITIES_DATA,
  ECOMMERCE_DATA,
  MARKETING_DATA,
  STORE_SETTINGS,
} from "@/mock/modules";
import { mockDelay } from "@/lib/mockHelpers";

const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
  !process.env.NEXT_PUBLIC_API_BASE_URL;

export async function getHomeOverview() {
  if (USE_MOCK) {
    await mockDelay(350);
    return { data: HOME_OVERVIEW };
  }
  return api.get("/home/overview");
}

export async function getGrowOverview() {
  if (USE_MOCK) {
    await mockDelay(350);
    return { data: GROW_DATA };
  }
  return api.get("/grow");
}

export async function getUtilitiesList() {
  if (USE_MOCK) {
    await mockDelay(350);
    return { data: UTILITIES_DATA };
  }
  return api.get("/utilities");
}

export async function getEcommerceOverview() {
  if (USE_MOCK) {
    await mockDelay(350);
    return { data: ECOMMERCE_DATA };
  }
  return api.get("/ecommerce");
}

export async function getMarketingOverview() {
  if (USE_MOCK) {
    await mockDelay(350);
    return { data: MARKETING_DATA };
  }
  return api.get("/marketing");
}

export async function getStoreSettings() {
  if (USE_MOCK) {
    await mockDelay(300);
    return { data: STORE_SETTINGS };
  }
  return api.get("/settings");
}
