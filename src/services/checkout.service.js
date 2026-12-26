import api, { USE_MOCK } from "@/services/api";
import { mockDelay } from "@/lib/mockHelpers";

export async function getCheckoutSettings() {
  if (USE_MOCK) {
    await mockDelay(150);
    return {
      success: true,
      codEnabled: true,
      onlineEnabled: true,
      freeShippingThreshold: 999,
      shippingCharge: 99,
    };
  }
  return api.get("/checkout/settings");
}

export async function getCheckoutQuote({
  addressId,
  couponCode,
  paymentMethodHint,
  items = [],
}) {
  if (USE_MOCK) {
    await mockDelay(250);
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const normalizedCoupon = String(couponCode || "").trim().toUpperCase();
    const discount =
      normalizedCoupon === "FESTIVE15" ? Math.round(subtotal * 0.15) : 0;
    const discounted = Math.max(0, subtotal - discount);
    const shipping = discounted >= 999 || subtotal === 0 ? 0 : 99;
    return {
      success: true,
      quoteId: `quote-${Date.now()}`,
      addressId,
      couponCode: discount > 0 ? normalizedCoupon : undefined,
      subtotal,
      discount,
      shipping,
      total: discounted + shipping,
      paymentMethodHint,
    };
  }

  return api.post("/checkout/quote", {
    addressId,
    couponCode: couponCode || undefined,
    paymentMethodHint,
  });
}

export async function confirmCheckoutQuoteApi({
  quoteId,
  paymentMethod,
  paymentPlan = "full",
  balanceCollection = "online",
}) {
  if (USE_MOCK) {
    await mockDelay(150);
    return { success: true, quoteId, paymentMethod };
  }
  return api.post("/checkout/confirm", {
    quoteId,
    paymentMethod,
    paymentPlan,
    balanceCollection,
  });
}

export async function getAvailableCouponsApi() {
  if (USE_MOCK) {
    await mockDelay(100);
    return {
      success: true,
      coupons: [{ code: "FESTIVE15", description: "15% off on your order" }],
    };
  }
  return api.get("/coupons/available");
}

export async function validateCouponApi(couponCode) {
  if (USE_MOCK) {
    await mockDelay(120);
    return { success: true, couponCode };
  }
  return api.post("/coupons/validate", { couponCode });
}

export async function getRazorpayKey() {
  if (USE_MOCK) {
    await mockDelay(120);
    return { success: true, keyId: "rzp_test_digiventurex_demo" };
  }
  return api.get("/public/razorpay-key");
}

export async function placeOrderApi({
  addressId,
  paymentMethod,
  quoteId,
  couponCode,
  giftIntent,
  totalAmount = 0,
}) {
  if (USE_MOCK) {
    await mockDelay(350);
    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const isOnline = String(paymentMethod).toLowerCase() === "online";
    return {
      success: true,
      order: {
        _id: orderId,
        id: orderId,
        paymentMethod,
        totalAmount,
        status: isOnline ? "PAYMENT_PENDING" : "CONFIRMED",
      },
      razorpayOrder: isOnline
        ? {
            id: `order_rzp_${Date.now()}`,
            amount: Math.round(totalAmount * 100),
            currency: "INR",
          }
        : null,
    };
  }

  return api.post("/orders/items", {
    addressId,
    paymentMethod,
    quoteId,
    couponCode: couponCode || undefined,
    giftIntent:
      giftIntent?.type === "gift_other" ? giftIntent : undefined,
  });
}

export async function verifyRazorpayPayment({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
  orderId,
}) {
  if (USE_MOCK) {
    await mockDelay(350);
    return {
      success: true,
      orderId,
      razorpay_payment_id: razorpay_payment_id || `pay_demo_${Date.now()}`,
      status: "CONFIRMED",
    };
  }

  return api.post("/orders/items/verify-payment", {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    orderId,
  });
}

export async function abandonOnlineCheckout(orderId) {
  if (USE_MOCK) {
    await mockDelay(150);
    return { success: true, orderId };
  }
  return api.post(
    `/orders/items/${encodeURIComponent(String(orderId))}/abandon-online-checkout`
  );
}

export async function fetchCustomerOrdersApi({ page = 1, limit = 20 } = {}) {
  if (USE_MOCK) {
    await mockDelay(150);
    return { success: true, orders: [] };
  }
  const res = await api.get("/orders/items", { params: { page, limit } });
  const leanOrders = Array.isArray(res?.orders) ? res.orders : [];
  if (leanOrders.length === 0) return res;

  // Lean list omits items/images; enrich each card from GET /orders/items/:orderId
  const detailed = await Promise.allSettled(
    leanOrders.map((o) =>
      o?.orderId ? api.get(`/orders/items/${encodeURIComponent(o.orderId)}`) : Promise.resolve(null)
    )
  );
  const enrichedOrders = leanOrders.map((o, idx) => {
    const settled = detailed[idx];
    const fullOrder =
      settled?.status === "fulfilled" ? settled.value?.order : null;
    return fullOrder ? { ...o, ...fullOrder } : o;
  });

  return { ...res, orders: enrichedOrders };
}

export async function fetchCustomerOrderByIdApi(orderId) {
  if (USE_MOCK) {
    await mockDelay(150);
    return { success: true, order: null };
  }
  return api.get(`/orders/items/${encodeURIComponent(String(orderId))}`);
}

export async function trackCustomerOrderApi(orderId) {
  if (USE_MOCK) {
    await mockDelay(150);
    return { success: true, tracking: null };
  }
  return api.get(`/orders/items/${encodeURIComponent(String(orderId))}/track`);
}
