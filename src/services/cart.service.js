import api, {
  AUTH_CONTEXT_USER,
  USE_MOCK,
  getAccessToken,
} from "@/services/api";
import { useCustomerAuthStore } from "@/store/useCustomerAuthStore";
import { mockDelay } from "@/lib/mockHelpers";

const MOCK_CART_KEY = "digiventurex_mock_cart";

function isLocalCartOnly() {
  if (USE_MOCK) return true;
  if (typeof window === "undefined") return true;
  return (
    !getAccessToken(AUTH_CONTEXT_USER) &&
    !useCustomerAuthStore.getState().isAuthenticated
  );
}

function readMockCart() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MOCK_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeMockCart(items) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MOCK_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

function buildCartResponse(items) {
  return {
    success: true,
    cart: {
      items,
      totalAmount: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      totalItems: items.reduce((sum, i) => sum + (i.quantity || 1), 0),
    },
  };
}

export async function fetchCartApi() {
  if (isLocalCartOnly()) {
    await mockDelay(100);
    return buildCartResponse(readMockCart());
  }
  return api.get("/cart");
}

export async function addToCartApi({
  productId,
  productSlug,
  variantId,
  quantity = 1,
  product,
}) {
  if (isLocalCartOnly()) {
    await mockDelay(100);
    const items = readMockCart();
    const existing = items.find(
      (i) => (i.productId || i.id) === (productId || product?.id)
    );
    const next = existing
      ? items.map((i) =>
          (i.productId || i.id) === (productId || product?.id)
            ? { ...i, quantity: i.quantity + quantity }
            : i
        )
      : [
          ...items,
          {
            id: productId || product?.id,
            productId: productId || product?.id,
            productSlug: productSlug || product?.id,
            variantId,
            name: product?.name || "Product",
            price: product?.price || 0,
            image: product?.image || "",
            category: product?.category || "",
            quantity,
          },
        ];
    writeMockCart(next);
    return buildCartResponse(next);
  }

  return api.post("/cart", { productSlug, productId, variantId, quantity });
}

export async function updateCartItemApi({ productId, variantId, quantity }) {
  if (isLocalCartOnly()) {
    await mockDelay(80);
    const items = readMockCart();
    const next =
      quantity <= 0
        ? items.filter((i) => (i.productId || i.id) !== productId)
        : items.map((i) =>
            (i.productId || i.id) === productId ? { ...i, quantity } : i
          );
    writeMockCart(next);
    return buildCartResponse(next);
  }

  return api.put("/cart/item", { productId, variantId, quantity });
}

export async function removeCartItemApi({ productId, variantId }) {
  if (isLocalCartOnly()) {
    await mockDelay(80);
    const next = readMockCart().filter(
      (i) => (i.productId || i.id) !== productId
    );
    writeMockCart(next);
    return buildCartResponse(next);
  }

  return api.delete("/cart/item", { data: { productId, variantId } });
}

export async function bulkRemoveCartItemsApi({ items }) {
  if (isLocalCartOnly()) {
    await mockDelay(80);
    const ids = new Set(items.map((x) => x.productId || x.id));
    const next = readMockCart().filter(
      (i) => !ids.has(i.productId || i.id)
    );
    writeMockCart(next);
    return buildCartResponse(next);
  }

  return api.post("/cart/bulk-remove", { items });
}

export async function clearCartApi() {
  if (isLocalCartOnly()) {
    await mockDelay(80);
    writeMockCart([]);
    return buildCartResponse([]);
  }
  return api.delete("/cart/clear");
}

export async function mergeCartApi({ items }) {
  if (isLocalCartOnly()) {
    await mockDelay(80);
    const current = readMockCart();
    const merged = [...current];
    for (const incoming of items || []) {
      const id = incoming.productId || incoming.id;
      const idx = merged.findIndex((i) => (i.productId || i.id) === id);
      if (idx >= 0) {
        merged[idx] = {
          ...merged[idx],
          quantity: merged[idx].quantity + (incoming.quantity || 1),
        };
      } else {
        merged.push(incoming);
      }
    }
    writeMockCart(merged);
    return buildCartResponse(merged);
  }
  return api.post("/cart/merge", { items });
}
