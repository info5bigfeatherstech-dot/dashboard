import api from "@/services/api";
import { mockDelay } from "@/lib/mockHelpers";

const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
  !process.env.NEXT_PUBLIC_API_BASE_URL;

export async function loginAdmin({ email, password }) {
  if (USE_MOCK) {
    await mockDelay(350);
    if (
      email?.trim().toLowerCase() === "admin@verveandco.in" &&
      password === "verve@2026"
    ) {
      return {
        data: {
          token: "mock-admin-jwt-token",
          user: {
            id: "admin-1",
            name: "Verve Admin",
            email: "admin@verveandco.in",
            role: "ADMIN",
          },
        },
      };
    }
    throw new Error(
      "Invalid email or password. Use admin@verveandco.in / verve@2026."
    );
  }

  return api.post("/auth/admin/login", { email, password });
}
