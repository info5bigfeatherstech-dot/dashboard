"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  Package,
  ShieldCheck,
  Smartphone,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { useShopStore } from "@/store/useShopStore";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const PAYMENT_METHODS = [
  { id: "UPI", label: "UPI / QR Pay", icon: Smartphone, desc: "GPay, PhonePe, Paytm" },
  { id: "CARD", label: "Credit / Debit Card", icon: CreditCard, desc: "Visa, Mastercard, RuPay" },
  { id: "COD", label: "Cash on Delivery", icon: Truck, desc: "Pay at your doorstep" },
];

export default function CheckoutPage() {
  const cart = useShopStore((s) => s.cart);
  const profile = useShopStore((s) => s.profile);
  const placeOrder = useShopStore((s) => s.placeOrder);

  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor = theme?.primaryColor || "#2563EB";
  const radius = theme?.radius ?? 8;

  const [form, setForm] = useState({
    name: profile?.name || "",
    email: profile?.email || "",
    phone: profile?.phone || "",
    address: profile?.address || "",
    city: profile?.city || "",
    state: profile?.state || "",
    pincode: profile?.pincode || "",
  });
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [placedOrder, setPlacedOrder] = useState(null);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const total = subtotal + shipping;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const order = placeOrder({
      shippingAddress: form,
      paymentMethod,
    });
    setPlacedOrder(order);
    toast.success(`Order ${order.id} placed successfully!`);
  };

  if (placedOrder) {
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
            Thank you, {placedOrder.shippingAddress.name.split(" ")[0]}!
          </h1>
          <p className="text-sm text-gray-500">
            Order <strong className="text-gray-900">{placedOrder.id}</strong> is
            confirmed and will be dispatched within 24 hours.
          </p>
        </div>

        <div
          className="border border-gray-200 bg-white p-6 text-left text-sm space-y-3 shadow-xs"
          style={{ borderRadius: `${radius}px` }}
        >
          <div className="flex justify-between">
            <span className="text-gray-500">Order ID</span>
            <span className="font-mono font-semibold text-gray-900">{placedOrder.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Payment Method</span>
            <span className="font-medium text-gray-900">{placedOrder.paymentMethod}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Delivering To</span>
            <span className="font-medium text-gray-900 text-right">
              {placedOrder.shippingAddress.address}, {placedOrder.shippingAddress.city} -{" "}
              {placedOrder.shippingAddress.pincode}
            </span>
          </div>
          <div className="border-t border-gray-100 pt-3 flex justify-between text-base font-bold text-gray-900">
            <span>Total Paid</span>
            <span>₹{placedOrder.total.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <Link
            href="/profile"
            className="px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: primaryColor, borderRadius: `${radius}px` }}
          >
            Track Order in Profile
          </Link>
          <Link
            href="/shop"
            className="border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            style={{ borderRadius: `${radius}px` }}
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
          style={{ backgroundColor: primaryColor, borderRadius: `${radius}px` }}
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
          href="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Cart
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500">
          <Lock className="h-3.5 w-3.5 text-green-600" />
          256-bit SSL Secure Checkout
        </span>
      </div>

      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
        Checkout
      </h1>

      <form
        onSubmit={handleSubmit}
        className="grid gap-8 lg:grid-cols-[1fr_400px] items-start"
      >
        <div className="space-y-6">
          {/* Step 1: Shipping Details */}
          <div
            className="border border-gray-200 bg-white p-6 space-y-5 shadow-2xs"
            style={{ borderRadius: `${radius}px` }}
          >
            <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3.5">
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: primaryColor }}
              >
                1
              </span>
              <h2 className="text-base font-bold text-gray-900">
                Shipping &amp; Contact Details
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Full Name</Label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Email Address</Label>
                <Input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Phone Number</Label>
                <Input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Pincode</Label>
                <Input
                  required
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs font-medium">Street Address / Apartment</Label>
                <Input
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">City</Label>
                <Input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">State</Label>
                <Input
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Step 2: Payment Method */}
          <div
            className="border border-gray-200 bg-white p-6 space-y-5 shadow-2xs"
            style={{ borderRadius: `${radius}px` }}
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

            <div className="grid gap-3 sm:grid-cols-3">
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
                      borderRadius: `${radius}px`,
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
                    <span className="text-[11px] text-gray-500">{pm.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Order Summary */}
        <div
          className="lg:sticky lg:top-24 border border-gray-200 bg-white p-6 space-y-5 shadow-xs"
          style={{ borderRadius: `${radius}px` }}
        >
          <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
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
                  <p className="text-[11px] text-gray-500">
                    Qty: {item.quantity}
                  </p>
                </div>
                <span className="text-xs font-bold text-gray-900 shrink-0">
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span className={shipping === 0 ? "text-green-600 font-medium" : ""}>
                {shipping === 0 ? "Free" : `₹${shipping}`}
              </span>
            </div>
            <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-gray-900 text-lg">
              <span>Total</span>
              <span>₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-4 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
            style={{ backgroundColor: primaryColor, borderRadius: `${radius}px` }}
          >
            Place Order • ₹{total.toLocaleString("en-IN")}
          </button>

          <div className="flex items-center justify-center gap-2 text-[11px] text-gray-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Safe &amp; encrypted payments</span>
          </div>
        </div>
      </form>
    </div>
  );
}
