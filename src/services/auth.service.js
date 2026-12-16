import api from "@/services/api";
import { mockDelay } from "@/lib/mockHelpers";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export async function loginAdmin({ email, password }) {
  if (USE_MOCK) {
    await mockDelay(400);
    if (
      email?.trim().toLowerCase() === "admin@digitalshowroom.in" &&
      password === "admin123"
    ) {
      return {
        data: {
          token: "mock-admin-jwt-token",
          user: {
            id: "admin-1",
            name: "Store Admin",
            email: "admin@digitalshowroom.in",
            role: "ADMIN",
          },
        },
      };
    }
    throw new Error("Invalid email or password. Use admin@digitalshowroom.in / admin123.");
  }

  return api.post("/auth/admin/login", { email, password });
}
