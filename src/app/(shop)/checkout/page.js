"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  Package,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { useQueryClient } from "@tanstack/react-query";
import { useShopStore } from "@/store/useShopStore";
import { useCustomerAuthStore } from "@/store/useCustomerAuthStore";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import { useAddresses } from "@/hooks/useAddresses";
import { useCustomerProfile } from "@/hooks/useCustomerAuth";
import { CART_KEYS, useCartQuery } from "@/hooks/useCart";
import {
  useAbandonOnlineCheckout,
  useAvailableCoupons,
  useCheckoutQuote,
  useConfirmCheckoutQuote,
  usePlaceOrder,
  useRazorpayKey,
  useValidateCoupon,
  useVerifyRazorpayPayment,
} from "@/hooks/useCheckout";
import AddressBook from "@/components/shop/AddressBook";
import RazorpayCheckout from "@/components/shop/RazorpayCheckout";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const PAYMENT_METHODS = [
  {
    id: "online",
    label: "Online (Razorpay)",
    icon: CreditCard,
    desc: "UPI, Cards, NetBanking",
  },
  {
    id: "cod",
    label: "Cash on Delivery",
    icon: Truck,
    desc: "Pay at your doorstep",
  },
];

export default function CheckoutPage() {
  const router = useRouter();
  const isCustomerLoggedIn = useCustomerAuthStore((s) => s.isAuthenticated);
  const authHydrated = useCustomerAuthStore((s) => s._hasHydrated);
  const customerUser = useCustomerAuthStore((s) => s.user);
  const { data: profileRes } = useCustomerProfile(
    Boolean(authHydrated && isCustomerLoggedIn)
  );

  const cart = useShopStore((s) => s.cart);
  const profile = useShopStore((s) => s.profile);
  const placeOrderInStore = useShopStore((s) => s.placeOrder);

  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor =
    !theme?.primaryColor || theme.primaryColor === "#2563EB"
      ? "#0B245B"
      : theme.primaryColor;
  const accentColor = "#FF6B00";
  const radius = theme?.radius ?? 8;

  const queryClient = useQueryClient();
  const { refetch: refetchCart } = useCartQuery();
  const { data: addrRes } = useAddresses();
  const { data: couponsRes } = useAvailableCoupons(
    Boolean(authHydrated && isCustomerLoggedIn)
  );
  const validateCouponMutation = useValidateCoupon();
  const quoteMutation = useCheckoutQuote();
  const confirmQuoteMutation = useConfirmCheckoutQuote();
  const placeOrderMutation = usePlaceOrder();
  const razorpayKeyMutation = useRazorpayKey();
  const verifyPaymentMutation = useVerifyRazorpayPayment();
  const abandonCheckoutMutation = useAbandonOnlineCheckout();

  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [quote, setQuote] = useState(null);
  const [placedOrder, setPlacedOrder] = useState(null);

  // Razorpay state
  const [rzpSession, setRzpSession] = useState({
    open: false,
    orderId: null,
    razorpayOrder: null,
    razorpayKey: null,
    totalAmount: 0,
  });

  useEffect(() => {
    if (authHydrated && !isCustomerLoggedIn) {
      router.replace("/login?redirect=/checkout");
    }
  }, [authHydrated, isCustomerLoggedIn, router]);

  // Auto-select default address when loaded
  useEffect(() => {
    if (!selectedAddress && addrRes?.defaultAddress) {
      setSelectedAddress(addrRes.defaultAddress);
    } else if (!selectedAddress && addrRes?.addresses?.[0]) {
      setSelectedAddress(addrRes.addresses[0]);
    }
  }, [addrRes, selectedAddress]);

  // Fetch checkout quote whenever cart, address, coupon, or payment method changes
  useEffect(() => {
    if (!isCustomerLoggedIn || cart.length === 0 || !selectedAddress?._id)
      return;
    quoteMutation.mutate(
      {
        addressId: selectedAddress._id,
        couponCode: appliedCoupon,
        paymentMethodHint: paymentMethod,
        items: cart,
      },
      {
        onSuccess: (res) => setQuote(res),
        onError: (err) => {
          if (err?.code === "CART_EMPTY" || err?.response?.data?.code === "CART_EMPTY") {
            refetchCart();
          }
        },
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCustomerLoggedIn, cart, selectedAddress?._id, appliedCoupon, paymentMethod]);

  const qObj = quote?.quote || quote;
  const activeQuoteId =
    qObj?.quoteId || qObj?._id || quote?.quoteId || quote?._id;
  const cartSubtotalFallback = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );
  const subtotal = Number(
    qObj?.itemsSubtotal ?? qObj?.subtotal ?? cartSubtotalFallback
  );
  const discount = Number(
    qObj?.promotionDiscount ?? qObj?.discount ?? 0
  );
  const shipping = Number(
    qObj?.deliveryCharges ??
      qObj?.shipping ??
      (subtotal >= 999 || subtotal === 0 ? 0 : 99)
  );
  const taxes = Number(qObj?.taxes ?? qObj?.gst ?? 0);
  const total = Number(
    qObj?.amountPayable ??
      qObj?.total ??
      Math.max(0, subtotal - discount) + shipping
  );
  const availableCoupons = Array.isArray(couponsRes?.coupons)
    ? couponsRes.coupons
    : [];

  const applyCouponCode = async (rawCode) => {
    const code = String(rawCode || "").trim().toUpperCase();
    if (!code) return;
    try {
      await validateCouponMutation.mutateAsync(code);
      setAppliedCoupon(code);
      setCouponInput(code);
      toast.success(`Coupon "${code}" applied!`);
    } catch (err) {
      toast.error(err?.message || `Coupon "${code}" is not applicable.`);
    }
  };

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    applyCouponCode(couponInput);
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    if (!selectedAddress) {
      toast.error("Please select or add a delivery address.");
      return;
    }

    try {
      const fetchFreshQuoteId = async () => {
        const freshQuote = await quoteMutation.mutateAsync({
          addressId: selectedAddress._id,
          couponCode: appliedCoupon,
          paymentMethodHint: paymentMethod,
          items: cart,
        });
        setQuote(freshQuote);
        return (
          freshQuote?.quoteId ||
          freshQuote?.quote?.quoteId ||
          freshQuote?.quote?._id ||
          freshQuote?._id
        );
      };

      let quoteIdToUse = activeQuoteId || (await fetchFreshQuoteId());

      try {
        await confirmQuoteMutation.mutateAsync({
          quoteId: quoteIdToUse,
          paymentMethod,
        });
      } catch (confirmErr) {
        const errCode = confirmErr?.code || confirmErr?.response?.data?.code;
        const errStatus = confirmErr?.status || confirmErr?.response?.status;
        if (
          errCode === "QUOTE_NOT_FOUND" ||
          errCode === "QUOTE_STALE" ||
          errStatus === 404 ||
          errStatus === 409
        ) {
          setQuote(null);
          quoteIdToUse = await fetchFreshQuoteId();
          await confirmQuoteMutation.mutateAsync({
            quoteId: quoteIdToUse,
            paymentMethod,
          });
        } else {
          throw confirmErr;
        }
      }

      const orderRes = await placeOrderMutation.mutateAsync({
        addressId: selectedAddress._id,
        paymentMethod,
        quoteId: quoteIdToUse,
        couponCode: appliedCoupon,
        totalAmount: total,
      });

      const orderId =
        orderRes?.order?.orderId ||
        orderRes?.order?.id ||
        orderRes?.order?._id ||
        orderRes?.orderId ||
        orderRes?._id ||
        orderRes?.id;

      if (paymentMethod === "online" && orderRes?.razorpayOrder) {
        const keyRes = await razorpayKeyMutation.mutateAsync();
        const rzpAmountInr = orderRes.razorpayOrder?.amount
          ? Number(orderRes.razorpayOrder.amount) / 100
          : 0;
        const resolvedTotal =
          Number(
            orderRes?.order?.grandTotal ??
              orderRes?.order?.totalAmount ??
              orderRes?.order?.amountPayable ??
              total
          ) || rzpAmountInr;
        setRzpSession({
          open: true,
          orderId,
          order: orderRes.order,
          razorpayOrder: orderRes.razorpayOrder,
          razorpayKey: keyRes?.keyId || keyRes,
          totalAmount: resolvedTotal,
        });
      } else {
        const finalTotal = Number(
          orderRes?.order?.grandTotal ??
            orderRes?.order?.totalAmount ??
            orderRes?.order?.amountPayable ??
            total ??
            0
        );
        const saved = placeOrderInStore({
          shippingAddress: {
            name: selectedAddress.fullName,
            phone: selectedAddress.phone,
            address: [selectedAddress.addressLine1, selectedAddress.addressLine2]
              .filter(Boolean)
              .join(", "),
            city: selectedAddress.city,
            state: selectedAddress.state,
            pincode: selectedAddress.postalCode,
          },
          paymentMethod: "COD",
        });
        setPlacedOrder({
          ...saved,
          id: orderId || saved.id,
          total: finalTotal || saved.total,
        });
        queryClient.invalidateQueries({ queryKey: CART_KEYS.all });
        queryClient.invalidateQueries({ queryKey: ["customer", "orders", "enriched"] });
        toast.success(`Order ${orderId || saved.id} placed!`);
      }
    } catch (err) {
      toast.error(err?.message || "Failed to place order.");
    }
  };

  const handleRazorpaySuccess = async (rzpResponse) => {
    try {
      const verifiedOrderId =
        rzpSession.orderId || rzpResponse?.notes?.orderId;
      const verifyRes = await verifyPaymentMutation.mutateAsync({
        razorpay_order_id: rzpResponse?.razorpay_order_id,
        razorpay_payment_id: rzpResponse?.razorpay_payment_id,
        razorpay_signature: rzpResponse?.razorpay_signature,
        orderId: verifiedOrderId,
      });
      const apiOrder = verifyRes?.order || rzpSession.order;
      const rzpAmountInr = rzpSession.razorpayOrder?.amount
        ? Number(rzpSession.razorpayOrder.amount) / 100
        : 0;
      const finalTotal =
        Number(
          apiOrder?.grandTotal ??
            apiOrder?.totalAmount ??
            apiOrder?.amountPayable ??
            rzpSession.totalAmount ??
            0
        ) || rzpAmountInr;
      const saved = placeOrderInStore({
        shippingAddress: {
          name: selectedAddress.fullName,
          phone: selectedAddress.phone,
          address: [selectedAddress.addressLine1, selectedAddress.addressLine2]
            .filter(Boolean)
            .join(", "),
          city: selectedAddress.city,
          state: selectedAddress.state,
          pincode: selectedAddress.postalCode,
        },
        paymentMethod: "Razorpay (Online)",
      });
      setRzpSession((prev) => ({ ...prev, open: false }));
      setPlacedOrder({
        ...saved,
        id: verifiedOrderId || saved.id,
        total: finalTotal || saved.total,
      });
      queryClient.invalidateQueries({ queryKey: CART_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ["customer", "orders", "enriched"] });
      toast.success("Payment verified & order confirmed!");
    } catch (err) {
      toast.error(err?.message || "Payment verification failed.");
    }
  };

  const resetAfterAbandon = async (orderId) => {
    setQuote(null);
    setRzpSession({
      open: false,
      orderId: null,
      order: null,
      razorpayOrder: null,
      razorpayKey: null,
      totalAmount: 0,
    });
    if (orderId) {
      await abandonCheckoutMutation.mutateAsync(orderId).catch(() => {});
    }
    await refetchCart().catch(() => {});
    if (selectedAddress?._id) {
      quoteMutation.mutate(
        {
          addressId: selectedAddress._id,
          couponCode: appliedCoupon,
          paymentMethodHint: paymentMethod,
          items: cart,
        },
        { onSuccess: (res) => setQuote(res) }
      );
    }
  };

  const handleRazorpayCancel = async () => {
    const orderId = rzpSession.orderId;
    await resetAfterAbandon(orderId);
    toast.info("Payment cancelled. Your cart items are preserved.");
  };

  const handleRazorpayFailure = async (message) => {
    const orderId = rzpSession.orderId;
    await resetAfterAbandon(orderId);
    toast.error(message || "Payment failed. Please try again.");
  };

  if (!authHydrated || !isCustomerLoggedIn) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-3">
        <p className="text-sm font-medium text-gray-600">
          Redirecting to sign in before checkout...
        </p>
      </div>
    );
  }

  if (placedOrder) {
    const profileUser = profileRes?.user || customerUser;
    const displayCustomerName =
      profileUser?.name ||
      profileUser?.fullName ||
      placedOrder.shippingAddress?.name ||
      "Shopper";
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-green-600">
            Order Placed Successfully
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Thank you, {displayCustomerName.split(" ")[0]}!
          </h1>
          <p className="text-sm text-gray-500">
            Order <strong className="text-gray-900">{placedOrder.id}</strong> is
            confirmed and will be dispatched within 24 hours.
          </p>
        </div>

        <div
          className="border border-gray-200 bg-white p-6 text-left text-sm space-y-3 shadow-xs"
          style={{ borderRadius: `${radius / 16}rem` }}
        >
          <div className="flex justify-between">
            <span className="text-gray-500">Order ID</span>
            <span className="font-mono font-semibold text-gray-900">
              {placedOrder.id}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Payment Method</span>
            <span className="font-medium text-gray-900">
              {placedOrder.paymentMethod}
            </span>
          </div>
          <div className="flex justify-between gap-6">
            <span className="text-gray-500 shrink-0">Delivering To</span>
            <span className="font-medium text-gray-900 text-right">
              {placedOrder.shippingAddress?.name ? `${placedOrder.shippingAddress.name}, ` : ""}
              {placedOrder.shippingAddress?.address},{" "}
              {placedOrder.shippingAddress?.city}
              {placedOrder.shippingAddress?.state ? `, ${placedOrder.shippingAddress.state}` : ""} -{" "}
              {placedOrder.shippingAddress?.pincode}
              {placedOrder.shippingAddress?.phone ? ` (${placedOrder.shippingAddress.phone})` : ""}
            </span>
          </div>
          <div className="border-t border-gray-100 pt-3 flex justify-between text-base font-bold text-gray-900">
            <span>Total</span>
            <span>₹{Number(placedOrder.total || 0).toLocaleString("en-IN")}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <Link
            href="/profile"
            className="px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: primaryColor, borderRadius: `${radius / 16}rem` }}
          >
            Track Order in Profile
          </Link>
          <Link
            href="/shop"
            className="border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            style={{ borderRadius: `${radius / 16}rem` }}
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">Your cart is empty</h1>
        <p className="text-sm text-gray-500">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="inline-block px-6 py-3 text-sm font-semibold text-white"
          style={{ backgroundColor: primaryColor, borderRadius: `${radius / 16}rem` }}
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>
      </div>

      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
        Checkout
      </h1>

      <div className="grid grid-cols-1 gap-6 lg:gap-8 lg:grid-cols-[1fr_25rem] items-start">
        <div className="space-y-6 min-w-0">
          {/* Step 1: Address Selection & Pincode Book */}
          <div
            className="border border-gray-200 bg-white p-6 space-y-4 shadow-2xs"
            style={{ borderRadius: `${radius / 16}rem` }}
          >
            <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3.5">
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: primaryColor }}
              >
                1
              </span>
              <h2 className="text-base font-bold text-gray-900">
                Select Delivery Address
              </h2>
            </div>

            <AddressBook
              selectable={true}
              selectedAddressId={selectedAddress?._id}
              onSelectAddress={setSelectedAddress}
              primaryColor={primaryColor}
              radius={radius}
            />
          </div>

          {/* Step 2: Payment Method */}
          <div
            className="border border-gray-200 bg-white p-6 space-y-5 shadow-2xs"
            style={{ borderRadius: `${radius / 16}rem` }}
          >
            <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3.5">
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: primaryColor }}
              >
                2
              </span>
              <h2 className="text-base font-bold text-gray-900">
                Payment Method
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {PAYMENT_METHODS.map((pm) => {
                const Icon = pm.icon;
                const active = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={cn(
                      "flex flex-col items-start gap-1.5 border p-4 text-left transition-all cursor-pointer",
                      active
                        ? "border-2 bg-gray-50/80 shadow-2xs"
                        : "border-gray-200 hover:bg-gray-50"
                    )}
                    style={{
                      borderRadius: `${radius / 16}rem`,
                      borderColor: active ? primaryColor : undefined,
                    }}
                  >
                    <Icon
                      className="h-5 w-5"
                      style={{ color: active ? primaryColor : "#6B7280" }}
                    />
                    <span className="text-xs font-bold text-gray-900">
                      {pm.label}
                    </span>
                    <span className="text-[0.6875rem] text-gray-500">{pm.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Order Summary */}
        <div
          className="lg:sticky lg:top-24 border border-gray-200 bg-white p-6 space-y-5 shadow-xs"
          style={{ borderRadius: `${radius / 16}rem` }}
        >
          <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-100 flex items-center justify-center">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Package className="h-4 w-4 text-gray-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900 truncate">
                    {item.name}
                  </p>
                  <p className="text-[0.6875rem] text-gray-500">
                    Qty: {item.quantity}
                  </p>
                </div>
                <span className="text-xs font-bold text-gray-900 shrink-0">
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>

          <form onSubmit={handleApplyCoupon} className="space-y-2.5">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                <Input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter coupon code"
                  className="h-9 pl-8 text-xs uppercase"
                />
              </div>
              {appliedCoupon ? (
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon("");
                    setCouponInput("");
                    toast.info("Coupon removed");
                  }}
                  className="border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-600 hover:bg-red-100 rounded-md cursor-pointer"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={validateCouponMutation.isPending}
                  className="border border-gray-200 bg-gray-50 px-3.5 text-xs font-semibold text-gray-800 hover:bg-gray-100 rounded-md cursor-pointer disabled:opacity-50"
                >
                  {validateCouponMutation.isPending ? "..." : "Apply"}
                </button>
              )}
            </div>

            {availableCoupons.length > 0 && !appliedCoupon && (
              <div className="flex flex-wrap gap-1.5">
                {availableCoupons.slice(0, 4).map((c) => {
                  const code = c?.code || c?.couponCode;
                  if (!code) return null;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => applyCouponCode(code)}
                      className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#FF6B00]/50 bg-orange-50/50 px-2.5 py-0.5 text-[0.6875rem] font-semibold text-[#FF6B00] hover:bg-orange-100/70 cursor-pointer"
                    >
                      <Tag className="h-2.5 w-2.5" />
                      {code}
                    </button>
                  );
                })}
              </div>
            )}
          </form>

          <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600 font-medium">
                <span>Discount ({appliedCoupon})</span>
                <span>−₹{discount.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span className={shipping === 0 ? "text-green-600 font-medium" : ""}>
                {shipping === 0 ? "Free" : `₹${shipping}`}
              </span>
            </div>
            {taxes > 0 && (
              <div className="flex justify-between text-gray-600">
                <span>Taxes / GST</span>
                <span>₹{taxes.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-gray-900 text-lg">
              <span>Total</span>
              <span>₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={placeOrderMutation.isPending}
            onClick={handlePlaceOrder}
            className="w-full py-3.5 px-4 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60"
            style={{
              backgroundColor:
                paymentMethod === "online" ? accentColor : primaryColor,
              borderRadius: `${radius / 16}rem`,
            }}
          >
            {placeOrderMutation.isPending
              ? "Processing..."
              : paymentMethod === "online"
              ? `Pay ₹${total.toLocaleString("en-IN")} with Razorpay`
              : `Place COD Order • ₹${total.toLocaleString("en-IN")}`}
          </button>

          <div className="flex items-center justify-center gap-2 text-[0.6875rem] text-gray-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Safe &amp; encrypted payments</span>
          </div>
        </div>
      </div>

      <RazorpayCheckout
        open={rzpSession.open}
        razorpayOrder={rzpSession.razorpayOrder}
        razorpayKey={rzpSession.razorpayKey}
        orderId={rzpSession.orderId}
        totalAmount={rzpSession.totalAmount}
        userEmail={profile?.email}
        userName={selectedAddress?.fullName || profile?.name}
        userPhone={selectedAddress?.phone || profile?.phone}
        onSuccess={handleRazorpaySuccess}
        onFailure={handleRazorpayFailure}
        onCancel={handleRazorpayCancel}
      />
    </div>
  );
}
