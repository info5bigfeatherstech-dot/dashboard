"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  PackageCheck,
  Truck,
  XCircle,
} from "lucide-react";
import { useCustomerAuthStore } from "@/store/useCustomerAuthStore";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import {
  useCustomerOrderDetail,
  useTrackCustomerOrder,
} from "@/hooks/useCheckout";

const SHIPPING_STEPS = [
  { key: "pending", label: "Order Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "packed", label: "Packed" },
  { key: "shipped", label: "Shipped" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

function getStepIndex(status) {
  const s = String(status || "").toLowerCase();
  if (s.includes("deliver")) return 5;
  if (s.includes("out")) return 4;
  if (s.includes("ship") || s.includes("transit") || s.includes("dispatch")) return 3;
  if (s.includes("pack") || s.includes("process") || s.includes("ready")) return 2;
  if (s.includes("confirm") || s.includes("paid")) return 1;
  return 0;
}

function formatDate(val) {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function OrderDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const orderId = decodeURIComponent(String(params?.orderId || ""));

  const isCustomerLoggedIn = useCustomerAuthStore((s) => s.isAuthenticated);
  const authHydrated = useCustomerAuthStore((s) => s._hasHydrated);
  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor =
    !theme?.primaryColor || theme.primaryColor === "#2563EB"
      ? "#0B245B"
      : theme.primaryColor;
  const radius = theme?.radius ?? 8;

  useEffect(() => {
    if (authHydrated && !isCustomerLoggedIn) {
      router.replace(`/login?redirect=/orders/${encodeURIComponent(orderId)}`);
    }
  }, [authHydrated, isCustomerLoggedIn, router, orderId]);

  const enabled = Boolean(authHydrated && isCustomerLoggedIn && orderId);
  const { data: orderRes, isLoading } = useCustomerOrderDetail(orderId, enabled);
  const { data: trackRes } = useTrackCustomerOrder(orderId, enabled);

  const order = orderRes?.order || orderRes;
  const tracking = trackRes?.tracking || trackRes;

  if (!authHydrated || !isCustomerLoggedIn) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-sm text-gray-500">
        Redirecting to sign in...
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
        <div className="h-40 animate-pulse rounded-lg bg-gray-100" />
        <div className="h-64 animate-pulse rounded-lg bg-gray-100" />
      </div>
    );
  }

  if (!order || !order.orderId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <Package className="h-12 w-12 mx-auto text-gray-300" />
        <h1 className="text-xl font-bold text-gray-900">Order not found</h1>
        <p className="text-sm text-gray-500">
          We couldn&apos;t load details for order {orderId}.
        </p>
        <Link
          href="/profile?tab=orders"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white"
          style={{ backgroundColor: primaryColor, borderRadius: `${radius / 16}rem` }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Order History
        </Link>
      </div>
    );
  }

  const status = String(order.orderStatus || order.status || "pending");
  const isCancelled =
    status.toLowerCase().includes("cancel") ||
    status.toLowerCase().includes("return");
  const currentStepIdx = getStepIndex(status);
  const progressPercent = isCancelled
    ? 0
    : Math.round((currentStepIdx / (SHIPPING_STEPS.length - 1)) * 100);

  const items = Array.isArray(order.items) ? order.items : [];
  const addr =
    (order.address && typeof order.address === "object"
      ? order.address
      : null) ||
    order.addressSnapshot ||
    order.shippingAddress ||
    {};

  const subtotal = Number(
    order.itemsSubtotal ??
      order.subtotal ??
      order.pricing?.itemsSubtotal ??
      items.reduce((sum, it) => {
        const qty = Number(it?.quantity || 1);
        const unit = Number(
          it?.unitPrice ??
            it?.price?.current ??
            it?.price?.sale ??
            it?.price?.base ??
            (typeof it?.price === "number" ? it.price : 0)
        );
        return sum + unit * qty;
      }, 0)
  );
  const discount = Number(
    order.promotionDiscount ??
      order.discount ??
      order.pricing?.discount ??
      0
  );
  const shipping = Number(
    order.deliveryCharges ??
      order.shippingCost ??
      order.pricing?.deliveryCharges ??
      0
  );
  const taxes = Number(order.taxes ?? order.gst ?? order.pricing?.taxes ?? 0);
  const total = Number(
    order.grandTotal ??
      order.totalAmount ??
      order.amountPayable ??
      order.pricing?.grandTotal ??
      0
  );

  const estDelivery =
    tracking?.estimatedDelivery ||
    order?.estimatedDelivery ||
    order?.edd ||
    null;

  const paymentMethod =
    order?.paymentInfo?.method || order?.paymentMethod || "Online";

  return (
    <div className="bg-gray-50/40 min-h-[75vh] py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <Link
              href="/profile?tab=orders"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-gray-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Order History
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <span className="font-mono">{order.orderId}</span>
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-semibold uppercase ${
                  isCancelled || status.toLowerCase().includes("fail")
                    ? "bg-red-50 text-red-700"
                    : status.toLowerCase().includes("pend") ||
                      status.toLowerCase().includes("process")
                    ? "bg-amber-50 text-amber-700"
                    : "bg-green-50 text-green-700"
                }`}
              >
                {status}
              </span>
            </h1>
            <p className="text-xs text-gray-500">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>

          <div
            className="flex items-center gap-2.5 border border-gray-200 bg-white px-4 py-2.5 shadow-2xs"
            style={{ borderRadius: `${radius / 16}rem` }}
          >
            <Calendar className="h-4 w-4 text-[#FF6B00]" />
            <div className="text-xs">
              <p className="text-gray-500">Estimated Delivery</p>
              <p className="font-semibold text-gray-900">
                {isCancelled
                  ? "Order Cancelled"
                  : estDelivery
                  ? formatDate(estDelivery)
                  : "3–5 Business Days"}
              </p>
            </div>
          </div>
        </div>

        {/* Shipping Progress Bar */}
        <div
          className="border border-gray-200 bg-white p-6 space-y-5 shadow-2xs"
          style={{ borderRadius: `${radius / 16}rem` }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Truck className="h-4 w-4" style={{ color: primaryColor }} />
              Shipping Progress
            </h2>
            {tracking?.statusSummary?.headline && (
              <span className="text-xs font-medium text-gray-600">
                {tracking.statusSummary.headline}
              </span>
            )}
          </div>

          {isCancelled ? (
            <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              <XCircle className="h-5 w-5 shrink-0" />
              <span>
                This order has been cancelled. Any eligible refund is processed
                automatically to your original payment method.
              </span>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${Math.max(8, progressPercent)}%`,
                    backgroundColor: "#FF6B00",
                  }}
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {SHIPPING_STEPS.map((step, idx) => {
                  const done = idx <= currentStepIdx;
                  return (
                    <div key={step.key} className="space-y-1 text-center">
                      <div
                        className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full text-[0.6875rem] font-bold ${
                          done
                            ? "bg-[#0B245B] text-white"
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : idx + 1}
                      </div>
                      <p
                        className={`text-[0.6875rem] font-medium ${
                          done ? "text-gray-900" : "text-gray-400"
                        }`}
                      >
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Items + Price & Address */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div
            className="lg:col-span-2 border border-gray-200 bg-white p-6 space-y-4 shadow-2xs"
            style={{ borderRadius: `${radius / 16}rem` }}
          >
            <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
              <PackageCheck className="h-4 w-4" style={{ color: primaryColor }} />
              Items Ordered ({items.length})
            </h2>

            <div className="divide-y divide-gray-100">
              {items.map((it, idx) => {
                const prod =
                  (it?.product && typeof it.product === "object"
                    ? it.product
                    : null) ||
                  (it?.productId && typeof it.productId === "object"
                    ? it.productId
                    : null);
                const prodFirstImg = Array.isArray(prod?.images)
                  ? prod.images[0]
                  : null;
                const prodImgUrl =
                  typeof prodFirstImg === "string"
                    ? prodFirstImg
                    : prodFirstImg?.url || prodFirstImg?.secure_url || "";
                const img =
                  it?.thumbnailUrl ||
                  it?.image ||
                  it?.imageUrl ||
                  it?.thumbnail ||
                  it?.productImage ||
                  it?.variantImage ||
                  prodImgUrl ||
                  it?.variant?.images?.[0]?.url ||
                  prod?.variants?.[0]?.images?.[0]?.url ||
                  prod?.seo?.og_image ||
                  "";
                const name =
                  it?.productName ||
                  it?.name ||
                  it?.title ||
                  prod?.name ||
                  prod?.title ||
                  "Product";
                const qty = Number(it?.quantity || 1);
                const unitPrice = Number(
                  it?.priceSnapshot?.unitPrice ??
                    it?.priceSnapshot?.finalUnitPrice ??
                    it?.unitPrice ??
                    it?.price?.current ??
                    it?.price?.sale ??
                    it?.price?.base ??
                    (typeof it?.price === "number" ? it.price : undefined) ??
                    (it?.lineTotal ? Number(it.lineTotal) / qty : 0)
                );
                const lineTotal = Number(it?.lineTotal ?? unitPrice * qty);

                return (
                  <div
                    key={it?._id || it?.id || idx}
                    className="flex items-center gap-4 py-3.5"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md border border-gray-100 bg-gray-50 flex items-center justify-center">
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={img}
                          alt={name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Package className="h-6 w-6 text-gray-300" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {name}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Qty: {qty} × ₹{unitPrice.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-gray-900">
                      ₹{lineTotal.toLocaleString("en-IN")}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-6">
            {/* Total Price Breakdown */}
            <div
              className="border border-gray-200 bg-white p-6 space-y-3 shadow-2xs"
              style={{ borderRadius: `${radius / 16}rem` }}
            >
              <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                <CreditCard className="h-4 w-4" style={{ color: primaryColor }} />
                Order Total
              </h2>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-₹{discount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>
                    {shipping === 0
                      ? "Free"
                      : `₹${shipping.toLocaleString("en-IN")}`}
                  </span>
                </div>
                {taxes > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>Taxes / GST</span>
                    <span>₹{taxes.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="border-t border-gray-100 pt-2.5 flex justify-between text-base font-bold text-gray-900">
                  <span>Total Price</span>
                  <span>₹{total.toLocaleString("en-IN")}</span>
                </div>
                <p className="text-[0.6875rem] text-gray-500 pt-1">
                  Payment Method:{" "}
                  <span className="font-medium text-gray-800 uppercase">
                    {paymentMethod}
                  </span>{" "}
                  ({order.paymentStatus || "pending"})
                </p>
              </div>
            </div>

            {/* Shipping Address */}
            <div
              className="border border-gray-200 bg-white p-6 space-y-2 shadow-2xs"
              style={{ borderRadius: `${radius / 16}rem` }}
            >
              <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2.5">
                <MapPin className="h-4 w-4" style={{ color: primaryColor }} />
                Delivery Address
              </h2>
              <div className="text-xs text-gray-600 space-y-0.5 pt-1">
                <p className="font-semibold text-gray-900">
                  {addr.fullName || addr.name || addr.recipientName || "Customer"}
                </p>
                <p>
                  {[
                    addr.addressLine1 || addr.street || addr.address,
                    addr.addressLine2 || addr.landmark,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <p>
                  {[addr.city, addr.state].filter(Boolean).join(", ")}
                  {addr.postalCode || addr.pincode || addr.zip
                    ? ` - ${addr.postalCode || addr.pincode || addr.zip}`
                    : ""}
                </p>
                {(addr.phone || addr.mobile) && (
                  <p className="pt-1">Phone: {addr.phone || addr.mobile}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-12 space-y-4">
          <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
          <div className="h-40 animate-pulse rounded-lg bg-gray-100" />
        </div>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}
