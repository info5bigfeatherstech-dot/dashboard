import api, { USE_MOCK } from "@/services/api";
import { mockDelay } from "@/lib/mockHelpers";

const MOCK_ADDRESSES_KEY = "digiventurex_mock_addresses";

const DEFAULT_ADDRESSES = [
  {
    _id: "addr-1",
    fullName: "Aarav Sharma",
    phone: "9876543210",
    addressLine1: "42 MG Road, Indiranagar",
    addressLine2: "Near Metro Station",
    area: "Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    postalCode: "560038",
    country: "India",
    addressType: "home",
    isDefault: true,
  },
];

function readMockAddresses() {
  if (typeof window === "undefined") return DEFAULT_ADDRESSES;
  try {
    const raw = window.localStorage.getItem(MOCK_ADDRESSES_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_ADDRESSES;
  } catch {
    return DEFAULT_ADDRESSES;
  }
}

function writeMockAddresses(list) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MOCK_ADDRESSES_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export async function getAddresses() {
  if (USE_MOCK) {
    await mockDelay(250);
    const list = readMockAddresses();
    const defaultAddress = list.find((a) => a.isDefault) || list[0] || null;
    const addresses = list.filter((a) => a._id !== defaultAddress?._id);
    return {
      success: true,
      count: list.length,
      defaultAddress,
      addresses,
    };
  }
  return api.get("/addresses");
}

export async function createAddress(payload) {
  if (USE_MOCK) {
    await mockDelay(300);
    const list = readMockAddresses();
    const newAddr = {
      ...payload,
      _id: `addr-${Date.now()}`,
      country: payload.country || "India",
    };
    const next = newAddr.isDefault
      ? [newAddr, ...list.map((a) => ({ ...a, isDefault: false }))]
      : [...list, newAddr];
    writeMockAddresses(next);
    return { success: true, address: newAddr };
  }
  return api.post("/addresses", payload);
}

export async function updateAddressById({ id, ...payload }) {
  if (USE_MOCK) {
    await mockDelay(300);
    const list = readMockAddresses();
    const next = list.map((a) => {
      if (a._id === id) return { ...a, ...payload };
      return payload.isDefault ? { ...a, isDefault: false } : a;
    });
    writeMockAddresses(next);
    const updated = next.find((a) => a._id === id);
    return { success: true, address: updated };
  }
  return api.put(`/addresses/${id}`, payload);
}

export async function deleteAddressById(id) {
  if (USE_MOCK) {
    await mockDelay(250);
    const list = readMockAddresses().filter((a) => a._id !== id);
    if (list.length > 0 && !list.some((a) => a.isDefault)) {
      list[0].isDefault = true;
    }
    writeMockAddresses(list);
    return { success: true, id };
  }
  return api.delete(`/addresses/${id}`);
}

/**
 * India Post Pincode Lookup (mirrors offer/src/.../UserAddress.jsx)
 * Returns { city, state, areas: string[] }
 */
export async function lookupPincode(pincode) {
  const clean = String(pincode || "").trim();
  if (!/^\d{6}$/.test(clean)) {
    throw new Error("Please enter a valid 6-digit pincode.");
  }

  const res = await fetch(`https://api.postalpincode.in/pincode/${clean}`);
  if (!res.ok) {
    throw new Error("Pincode lookup service unavailable.");
  }
  const data = await res.json();
  const entry = Array.isArray(data) ? data[0] : null;
  if (!entry || entry.Status !== "Success" || !Array.isArray(entry.PostOffice) || entry.PostOffice.length === 0) {
    throw new Error("Invalid pincode — please check and try again.");
  }

  const first = entry.PostOffice[0];
  const areas = Array.from(
    new Set(entry.PostOffice.map((po) => po.Name).filter(Boolean))
  );

  return {
    pincode: clean,
    city: first.District || "",
    state: first.State || "",
    areas,
  };
}

/**
 * Delivery & COD serviceability check by pincode
 */
export async function checkPincodeServiceability(pincode) {
  const clean = String(pincode || "").trim();
  if (!/^\d{6}$/.test(clean)) {
    throw new Error("Enter a valid 6-digit pincode.");
  }

  if (USE_MOCK) {
    await mockDelay(300);
    const info = await lookupPincode(clean).catch(() => ({
      city: "Metro Area",
      state: "India",
      areas: [],
    }));
    const firstDigit = Number(clean[0]);
    const estimatedDays = firstDigit <= 4 ? "2–3 Days" : "3–5 Days";
    return {
      success: true,
      isDeliverable: true,
      codAvailable: true,
      prepaidAvailable: true,
      estimatedDays,
      city: info.city,
      state: info.state,
    };
  }

  const res = await api.post("/delivery/check-delivery", { pincode: clean });
  return {
    ...res,
    isDeliverable:
      res?.isDeliverable ?? res?.serviceable ?? res?.deliverable ?? true,
    codAvailable: res?.codAvailable ?? res?.cod ?? true,
    estimatedDays:
      res?.estimatedDays ?? res?.eta ?? res?.deliveryDays ?? "3–5 Days",
  };
}
