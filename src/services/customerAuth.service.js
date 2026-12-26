import api, {
  AUTH_CONTEXT_USER,
  USE_MOCK,
  USER_ACCESS_TOKEN_KEY,
  clearAccessTokenSchedule,
  notifyAccessTokenStored,
} from "@/services/api";
import { mockDelay } from "@/lib/mockHelpers";

const MOCK_USER_KEY = "digiventurex_mock_customer";

const DEFAULT_MOCK_CUSTOMER = {
  id: "cust-101",
  name: "Aarav Sharma",
  email: "aarav@example.com",
  phone: "9876543210",
  role: "customer",
};

function readMockCustomer() {
  if (typeof window === "undefined") return DEFAULT_MOCK_CUSTOMER;
  try {
    const raw = window.localStorage.getItem(MOCK_USER_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_MOCK_CUSTOMER;
  } catch {
    return DEFAULT_MOCK_CUSTOMER;
  }
}

function writeMockCustomer(user) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MOCK_USER_KEY, JSON.stringify(user));
  } catch {
    // ignore
  }
}

function storeUserAccessToken(token) {
  if (typeof window === "undefined" || !token) return;
  window.localStorage.setItem(USER_ACCESS_TOKEN_KEY, token);
  notifyAccessTokenStored(AUTH_CONTEXT_USER);
}

export async function loginCustomer({ identifier, password }) {
  if (USE_MOCK) {
    await mockDelay(350);
    if (!identifier?.trim() || !password?.trim()) {
      throw new Error("Please enter email/phone and password.");
    }
    const base = readMockCustomer();
    const user = {
      ...base,
      email: identifier.includes("@") ? identifier.trim() : base.email,
      phone: /^\d{10}$/.test(identifier.trim()) ? identifier.trim() : base.phone,
    };
    writeMockCustomer(user);
    storeUserAccessToken("mock-customer-jwt");
    return { success: true, accessToken: "mock-customer-jwt", user };
  }

  const res = await api.post("/auth/login", {
    identifier,
    password,
    portal: "ecomm",
  });
  storeUserAccessToken(res?.accessToken);
  return res;
}

export async function registerCustomer({ name, email, phone, password }) {
  if (USE_MOCK) {
    await mockDelay(400);
    if (!name?.trim() || !password?.trim()) {
      throw new Error("Name and password are required.");
    }
    const user = {
      id: `cust-${Date.now()}`,
      name: name.trim(),
      email: email?.trim() || "",
      phone: phone?.trim() || "",
      role: "customer",
    };
    writeMockCustomer(user);
    storeUserAccessToken("mock-customer-jwt");
    return { success: true, accessToken: "mock-customer-jwt", user };
  }

  const res = await api.post("/auth/register", { name, email, phone, password });
  storeUserAccessToken(res?.accessToken);
  return res;
}

export async function googleLoginCustomer({ idToken }) {
  if (USE_MOCK) {
    await mockDelay(300);
    const user = {
      id: "cust-google-101",
      name: "Google Shopper",
      email: "shopper@gmail.com",
      phone: "",
      role: "customer",
    };
    writeMockCustomer(user);
    storeUserAccessToken("mock-customer-jwt");
    return { success: true, accessToken: "mock-customer-jwt", user };
  }

  const res = await api.post("/auth/google", { idToken });
  storeUserAccessToken(res?.accessToken);
  return res;
}

export async function getCustomerProfile() {
  if (USE_MOCK) {
    await mockDelay(200);
    return { success: true, user: readMockCustomer() };
  }
  return api.get("/auth/me");
}

export async function updateCustomerProfile({ name, phone }) {
  if (USE_MOCK) {
    await mockDelay(300);
    const updated = {
      ...readMockCustomer(),
      ...(name !== undefined ? { name } : {}),
      ...(phone !== undefined ? { phone } : {}),
    };
    writeMockCustomer(updated);
    return { success: true, user: updated };
  }
  return api.put("/auth/profile", { name, phone });
}

export async function logoutCustomer() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(USER_ACCESS_TOKEN_KEY);
    clearAccessTokenSchedule(AUTH_CONTEXT_USER);
  }
  if (USE_MOCK) {
    await mockDelay(150);
    return { success: true };
  }
  return api.post("/auth/logout", { portal: "ecomm" }, { skipAuthRefresh: true });
}

export async function forgotPasswordFindUser({ phone }) {
  if (USE_MOCK) {
    await mockDelay(300);
    if (!/^\d{10}$/.test(String(phone || "").trim())) {
      throw new Error("Please enter a valid 10-digit phone number.");
    }
    return {
      success: true,
      resetToken: `mock-reset-${Date.now()}`,
      phone,
      message: "Account found. Enter your new password.",
    };
  }
  return api.post("/auth/forgot-password/find-user", { phone });
}

export async function forgotPasswordResetDirect({
  resetToken,
  newPassword,
  confirmPassword,
}) {
  if (USE_MOCK) {
    await mockDelay(300);
    if (!newPassword || newPassword !== confirmPassword) {
      throw new Error("Passwords do not match.");
    }
    return { success: true, message: "Password reset successfully!" };
  }
  return api.post("/auth/forgot-password/reset-direct", {
    resetToken,
    newPassword,
    confirmPassword,
  });
}
