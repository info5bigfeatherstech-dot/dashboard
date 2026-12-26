"use client";

import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useShopStore } from "@/store/useShopStore";
import { useCustomerAuthStore } from "@/store/useCustomerAuthStore";
import {
  useCartQuery,
  useRemoveCartItem,
  useUpdateCartItem,
} from "@/hooks/useCart";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";

export default function CartDrawer() {
  const isCartOpen = useShopStore((s) => s.isCartOpen);
  const setCartOpen = useShopStore((s) => s.setCartOpen);
  const closeCart = useShopStore((s) => s.closeCart);
  const cart = useShopStore((s) => s.cart);
  const isCustomerLoggedIn = useCustomerAuthStore((s) => s.isAuthenticated);
  useCartQuery();
  const updateCartItem = useUpdateCartItem();
  const removeCartItem = useRemoveCartItem();

  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor = theme?.primaryColor || "#2563EB";
  const radius = theme?.radius ?? 8;

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const total = subtotal + shipping;
  const freeShippingProgress = Math.min(100, Math.round((subtotal / 999) * 100));

  return (
    <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md flex flex-col p-0 gap-0 bg-white"
      >
        <SheetHeader className="border-b border-gray-200 px-5 py-4 pr-12">
          <SheetTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
            <ShoppingBag className="h-4 w-4" style={{ color: primaryColor }} />
            Your Cart ({totalItems})
          </SheetTitle>
        </SheetHeader>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-gray-900">
                  Your cart is empty
                </p>
                <p className="text-xs text-gray-500">
                  Add products to your cart to see them here.
                </p>
              </div>
              <Link
                href="/shop"
                onClick={closeCart}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-90"
                style={{
                  backgroundColor: primaryColor,
                  borderRadius: `${radius / 16}rem`,
                }}
              >
                Browse Products
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3.5">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 border border-gray-200 bg-white p-3"
                  style={{ borderRadius: `${radius / 16}rem` }}
                >
                  <Link
                    href={`/product/${item.productSlug || item.id}`}
                    onClick={closeCart}
                    className="h-18 w-18 shrink-0 overflow-hidden rounded-md bg-gray-100 flex items-center justify-center"
                  >
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package className="h-5 w-5 text-gray-400" />
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/product/${item.productSlug || item.id}`}
                          onClick={closeCart}
                          className="text-xs font-semibold text-gray-900 hover:underline line-clamp-1"
                        >
                          {item.name}
                        </Link>
                        <p className="text-[0.6875rem] text-gray-500">
                          ₹{Number(item.price).toLocaleString("en-IN")}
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
                        className="text-gray-400 hover:text-red-500 p-1"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-md border border-gray-200">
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
                          className="flex h-7 w-7 items-center justify-center text-gray-600 hover:bg-gray-50"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold">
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
                          className="flex h-7 w-7 items-center justify-center text-gray-600 hover:bg-gray-50"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-xs font-bold text-gray-900">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-gray-200 bg-gray-50/60 p-5 space-y-3">
            <div className="space-y-1.5 text-xs">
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
              <div className="flex justify-between text-sm font-bold text-gray-900 pt-1.5 border-t border-gray-200">
                <span>Total</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Link
                href={isCustomerLoggedIn ? "/checkout" : "/login?redirect=/checkout"}
                onClick={closeCart}
                className="flex w-full items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white shadow-xs hover:opacity-90 transition-opacity"
                style={{
                  backgroundColor: primaryColor,
                  borderRadius: `${radius / 16}rem`,
                }}
              >
                {isCustomerLoggedIn ? "Proceed to Checkout" : "Sign In to Checkout"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
