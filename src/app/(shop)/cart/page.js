"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { useShopStore } from "@/store/useShopStore";
import { useCustomerAuthStore } from "@/store/useCustomerAuthStore";
import { useRemoveCartItem, useUpdateCartItem } from "@/hooks/useCart";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import { Input } from "@/components/ui/input";

export default function CartPage() {
  const cart = useShopStore((s) => s.cart);
  const isCustomerLoggedIn = useCustomerAuthStore((s) => s.isAuthenticated);
  const updateCartItem = useUpdateCartItem();
  const removeCartItem = useRemoveCartItem();

  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor = theme?.primaryColor || "#2563EB";
  const radius = theme?.radius ?? 8;

  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = appliedPromo ? Math.round(subtotal * 0.15) : 0;
  const discountedSubtotal = subtotal - discount;
  const shipping = discountedSubtotal >= 999 || subtotal === 0 ? 0 : 99;
  const total = discountedSubtotal + shipping;
  const freeShippingProgress = Math.min(100, Math.round((discountedSubtotal / 999) * 100));

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === "FESTIVE15") {
      setAppliedPromo(true);
      toast.success("FESTIVE15 applied — 15% off!");
    } else {
      toast.error("Invalid code. Try FESTIVE15 for 15% off.");
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold text-gray-900">Your cart is empty</h1>
          <p className="text-sm text-gray-500">
            Explore our latest collection and add items to your bag.
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
          style={{ backgroundColor: primaryColor, borderRadius: `${radius / 16}rem` }}
        >
          Continue Shopping
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
          Shopping Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
        </h1>
        <Link
          href="/shop"
          className="text-xs font-semibold hover:underline"
          style={{ color: primaryColor }}
        >
          ← Continue Shopping
        </Link>
      </div>

      {/* Free Shipping Progress */}
      <div
        className="border border-gray-200 bg-gray-50/70 p-4 space-y-2"
        style={{ borderRadius: `${radius / 16}rem` }}
      >
        <div className="flex items-center gap-2 text-xs font-medium text-gray-700">
          <Truck className="h-4 w-4" style={{ color: primaryColor }} />
          {shipping === 0 ? (
            <span>You&apos;ve unlocked <strong>Free Express Shipping!</strong></span>
          ) : (
            <span>
              Add <strong>₹{(999 - discountedSubtotal).toLocaleString("en-IN")}</strong> more for Free Express Shipping
            </span>
          )}
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${freeShippingProgress}%`,
              backgroundColor: primaryColor,
            }}
          />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px] items-start">
        {/* Cart Items */}
        <div className="space-y-3.5">
          {cart.map((item) => (
            <div
              key={item.id}
              className="flex gap-4 border border-gray-200 bg-white p-4 shadow-2xs"
              style={{ borderRadius: `${radius / 16}rem` }}
            >
              <Link
                href={`/product/${item.productSlug || item.id}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-100 flex items-center justify-center"
              >
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Package className="h-7 w-7 text-gray-400" />
                )}
              </Link>

              <div className="flex flex-1 flex-col justify-between min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[0.6875rem] font-medium uppercase tracking-wider text-gray-400">
                      {item.category}
                    </span>
                    <Link
                      href={`/product/${item.productSlug || item.id}`}
                      className="block text-sm sm:text-base font-semibold text-gray-900 hover:underline line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-gray-500 mt-0.5">
                      ₹{Number(item.price).toLocaleString("en-IN")} each
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      removeCartItem.mutate({
                        productId: item.productId || item.id,
                        variantId: item.variantId,
                      })
                    }
                    className="text-gray-400 hover:text-red-500 p-1.5 rounded-md hover:bg-red-50 transition-colors"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-lg border border-gray-200 bg-gray-50/50">
                    <button
                      type="button"
                      onClick={() => {
                        if (item.quantity <= 1) {
                          removeCartItem.mutate({
                            productId: item.productId || item.id,
                            variantId: item.variantId,
                          });
                        } else {
                          updateCartItem.mutate({
                            productId: item.productId || item.id,
                            variantId: item.variantId,
                            quantity: item.quantity - 1,
                          });
                        }
                      }}
                      className="flex h-8 w-8 items-center justify-center text-gray-600 hover:bg-gray-100 rounded-l-lg"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-9 text-center text-xs font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCartItem.mutate({
                          productId: item.productId || item.id,
                          variantId: item.variantId,
                          quantity: item.quantity + 1,
                        })
                      }
                      className="flex h-8 w-8 items-center justify-center text-gray-600 hover:bg-gray-100 rounded-r-lg"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <span className="text-base font-bold text-gray-900">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div
          className="border border-gray-200 bg-white p-6 space-y-5 shadow-xs"
          style={{ borderRadius: `${radius / 16}rem` }}
        >
          <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>

          {/* Promo Code */}
          <form onSubmit={handleApplyPromo} className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <Input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Promo code (FESTIVE15)"
                className="h-9 pl-8 text-xs"
              />
            </div>
            <button
              type="submit"
              className="border border-gray-200 bg-gray-50 px-3.5 text-xs font-semibold text-gray-800 hover:bg-gray-100 rounded-md cursor-pointer"
            >
              Apply
            </button>
          </form>

          <div className="space-y-2.5 text-sm border-t border-gray-100 pt-4">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            {appliedPromo && (
              <div className="flex justify-between text-green-600 font-medium">
                <span>Promo (FESTIVE15)</span>
                <span>−₹{discount.toLocaleString("en-IN")}</span>
              </div>
            )}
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

          <Link
            href={isCustomerLoggedIn ? "/checkout" : "/login?redirect=/checkout"}
            className="flex w-full items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
            style={{ backgroundColor: primaryColor, borderRadius: `${radius / 16}rem` }}
          >
            {isCustomerLoggedIn ? "Proceed to Checkout" : "Sign In to Checkout"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
