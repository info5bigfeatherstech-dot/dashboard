import api, { USE_MOCK } from "@/services/api";
import { mockDelay } from "@/lib/mockHelpers";

export async function submitContactMessage(payload) {
  if (USE_MOCK) {
    await mockDelay(450);
    return {
      success: true,
      ticketId: `TKT-${Math.floor(10000 + Math.random() * 90000)}`,
      message: "Thank you for reaching out! Our team will reply within 24 hours.",
    };
  }
  return api.post("/contact", payload);
}
