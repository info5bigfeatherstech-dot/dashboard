"use client";

import Link from "next/link";
import { Store } from "lucide-react";

export default function FooterSection({ props, theme = {}, isLive = false }) {
  const primaryColor = theme?.primaryColor || "#2563EB";
  const brandName =
    !theme?.brandName || theme.brandName === "Digital Showroom"
      ? props.brandName && props.brandName !== "Digital Showroom"
        ? props.brandName
        : "Verve & Co."
      : theme.brandName;

  return (
    <footer className="border-t border-[#EAE2D6] bg-[#FAF6F0] text-gray-700 px-4 sm:px-6 lg:px-8 py-12">
      <div className="mx-auto max-w-7xl grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div className="space-y-3 sm:col-span-2">
          <div className="flex items-center gap-2.5">
            {theme?.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={theme.logoUrl}
                alt={brandName}
                className="h-8 w-auto max-w-[120px] rounded bg-white p-0.5 object-contain"
              />
            ) : (
              <div
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: primaryColor }}
              >
                <Store className="h-4 w-4" />
              </div>
            )}
            <span className="text-base font-bold text-gray-900">{brandName}</span>
          </div>
          {props.tagline && (
            <p className="text-xs sm:text-sm text-gray-600 max-w-md leading-relaxed">
              {props.tagline}
            </p>
          )}
        </div>

        {/* Shop Links */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-900">
            Shop
          </p>
          <ul className="space-y-2 text-xs text-gray-600">
            <li>
              {isLive ? (
                <Link href="/shop" className="hover:text-gray-900 transition-colors">
                  All Products
                </Link>
              ) : (
                <span>All Products</span>
              )}
            </li>
            <li>
              {isLive ? (
                <Link href="/wishlist" className="hover:text-gray-900 transition-colors">
                  Wishlist
                </Link>
              ) : (
                <span>Wishlist</span>
              )}
            </li>
            <li>
              {isLive ? (
                <Link href="/cart" className="hover:text-gray-900 transition-colors">
                  Shopping Cart
                </Link>
              ) : (
                <span>Shopping Cart</span>
              )}
            </li>
          </ul>
        </div>

        {/* Account Links */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-900">
            Account
          </p>
          <ul className="space-y-2 text-xs text-gray-600">
            <li>
              {isLive ? (
                <Link href="/profile" className="hover:text-gray-900 transition-colors">
                  My Profile &amp; Orders
                </Link>
              ) : (
                <span>My Profile &amp; Orders</span>
              )}
            </li>
            <li>
              {isLive ? (
                <Link href="/checkout" className="hover:text-gray-900 transition-colors">
                  Checkout
                </Link>
              ) : (
                <span>Checkout</span>
              )}
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-7xl mt-10 pt-6 border-t border-[#EAE2D6] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-gray-500">
        <p>{props.copyright}</p>
        <p>Powered by Digital Showroom</p>
      </div>
    </footer>
  );
}
