import api from "@/services/api";
import { INITIAL_WEBSITE_CONFIG, WEBSITE_TEMPLATES } from "@/mock/website";
import { mockDelay } from "@/lib/mockHelpers";

const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
  !process.env.NEXT_PUBLIC_API_BASE_URL;
const STORAGE_KEY = "digital-showroom-website-config";

let mockWebsiteConfig = JSON.parse(JSON.stringify(INITIAL_WEBSITE_CONFIG));

function readPersistedMockConfig() {
  if (typeof window === "undefined") return mockWebsiteConfig;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return mockWebsiteConfig;
    const parsed = JSON.parse(raw);
    if (parsed?.state?.config) {
      mockWebsiteConfig = parsed.state.config;
    }
  } catch {
    // ignore storage errors
  }
  return mockWebsiteConfig;
}

function writePersistedMockConfig(config) {
  mockWebsiteConfig = JSON.parse(JSON.stringify(config));
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const existing = raw ? JSON.parse(raw) : { state: {}, version: 0 };
    existing.state = { ...(existing.state || {}), config: mockWebsiteConfig };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // ignore storage errors
  }
}

export async function getTemplates() {
  if (USE_MOCK) {
    await mockDelay(350);
    return { data: WEBSITE_TEMPLATES };
  }
  return api.get("/website/templates");
}

export async function getWebsiteConfig() {
  if (USE_MOCK) {
    await mockDelay(200);
    return { data: readPersistedMockConfig() };
  }
  return api.get("/website/config");
}

export async function saveWebsiteConfig(config) {
  if (USE_MOCK) {
    await mockDelay(300);
    writePersistedMockConfig(config);
    return { data: mockWebsiteConfig };
  }
  return api.put("/website/config", config);
}

export async function activateTemplate(templateId) {
  if (USE_MOCK) {
    await mockDelay(300);
    const current = readPersistedMockConfig();
    const updated = { ...current, template: templateId };
    writePersistedMockConfig(updated);
    return { data: updated };
  }
  return api.post("/website/templates/activate", { templateId });
}
