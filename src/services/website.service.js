import api from "@/services/api";
import { INITIAL_WEBSITE_CONFIG, WEBSITE_TEMPLATES } from "@/mock/website";
import { mockDelay } from "@/lib/mockHelpers";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

let mockWebsiteConfig = JSON.parse(JSON.stringify(INITIAL_WEBSITE_CONFIG));

export async function getTemplates() {
  if (USE_MOCK) {
    await mockDelay(350);
    return { data: WEBSITE_TEMPLATES };
  }
  return api.get("/website/templates");
}

export async function getWebsiteConfig() {
  if (USE_MOCK) {
    await mockDelay(350);
    return { data: mockWebsiteConfig };
  }
  return api.get("/website/config");
}

export async function saveWebsiteConfig(config) {
  if (USE_MOCK) {
    await mockDelay(400);
    mockWebsiteConfig = JSON.parse(JSON.stringify(config));
    return { data: mockWebsiteConfig };
  }
  return api.put("/website/config", config);
}

export async function activateTemplate(templateId) {
  if (USE_MOCK) {
    await mockDelay(350);
    mockWebsiteConfig = { ...mockWebsiteConfig, template: templateId };
    return { data: mockWebsiteConfig };
  }
  return api.post("/website/templates/activate", { templateId });
}
