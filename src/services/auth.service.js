import api, {
  AUTH_CONTEXT_ADMIN,
  clearAccessToken,
  setAccessToken,
} from "@/services/api";
import { mockDelay } from "@/lib/mockHelpers";

const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
  !process.env.NEXT_PUBLIC_API_BASE_URL;

export const ADMIN_ECOMM_PORTAL = "admin-ecomm";

export const VALID_ADMIN_ROLES = [
  "admin",
  "product_manager",
  "order_manager",
  "marketing_manager",
  "inventory_manager",
  "packing_viewer",
];

export function isValidAdminRole(role) {
  return VALID_ADMIN_ROLES.includes(String(role || "").trim().toLowerCase());
}

export async function loginAdmin({ identifier, email, password }) {
  const resolvedIdentifier = String(identifier ?? email ?? "").trim();

  if (USE_MOCK) {
    await mockDelay(350);
    if (
      resolvedIdentifier.toLowerCase() === "admin@verveandco.in" &&
      password === "verve@2026"
    ) {
      return {
        accessToken: "mock-admin-jwt-token",
        user: {
          id: "admin-1",
          name: "Verve Admin",
          email: "admin@verveandco.in",
          role: "admin",
        },
      };
    }
    throw new Error("Invalid credentials.");
  }

  const res = await api.post(
    "/auth/login",
    {
      identifier: resolvedIdentifier,
      password,
      portal: ADMIN_ECOMM_PORTAL,
    },
    { authContext: AUTH_CONTEXT_ADMIN }
  );

  const accessToken = res?.accessToken || res?.token;
  const user = res?.user;

  if (!user?.role || !isValidAdminRole(user.role)) {
    clearAccessToken(AUTH_CONTEXT_ADMIN);
    throw new Error("Access denied. Insufficient permissions.");
  }

  if (accessToken) {
    setAccessToken(AUTH_CONTEXT_ADMIN, accessToken);
  }

  return { accessToken, user };
}

export async function getAdminMe() {
  if (USE_MOCK) return null;

  const res = await api.get("/auth/me", { authContext: AUTH_CONTEXT_ADMIN });
  const user = res?.user;

  if (!user?.role || !isValidAdminRole(user.role)) {
    clearAccessToken(AUTH_CONTEXT_ADMIN);
    throw new Error("Access denied. Insufficient permissions.");
  }

  return user;
}

export async function logoutAdmin() {
  try {
    if (!USE_MOCK) {
      await api.post(
        "/auth/logout",
        { portal: ADMIN_ECOMM_PORTAL },
        { authContext: AUTH_CONTEXT_ADMIN }
      );
    }
  } finally {
    clearAccessToken(AUTH_CONTEXT_ADMIN);
  }
}
