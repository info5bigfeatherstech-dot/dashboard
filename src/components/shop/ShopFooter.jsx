"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandLogo from "@/components/shop/BrandLogo";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";

export default function ShopFooter() {
  const pathname = usePathname();
  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor =
    !theme?.primaryColor || theme.primaryColor === "#2563EB"
      ? "#0B245B"
      : theme.primaryColor;
  const brandName =
    !theme?.brandName ||
    theme.brandName === "Digital Showroom" ||
    theme.brandName === "Verve & Co."
      ? "DigiVentureX"
      : theme.brandName;

  if (pathname?.startsWith("/profile")) {
    return null;
  }

  return (
    <footer className="border-t border-[#EAE2D6] bg-[#FAF6F0] text-gray-700 px-4 sm:px-6 lg:px-8 py-12">
      <div className="mx-auto max-w-7xl grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3 sm:col-span-2">
          <BrandLogo
            logoUrl={theme?.logoUrl}
            brandName={brandName}
            primaryColor={primaryColor}
            size="sm"
          />
          <p className="text-xs sm:text-sm text-gray-600 max-w-md leading-relaxed">
            Thoughtfully designed apparel, homeware, and tech essentials
            crafted for modern living.
          </p>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-900">
            Shop
          </p>
          <ul className="space-y-2 text-xs text-gray-600">
            <li>
              <Link href="/shop" className="hover:text-gray-900 transition-colors">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="hover:text-gray-900 transition-colors">
                Wishlist
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-gray-900 transition-colors">
                Shopping Cart
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-900">
            Account
          </p>
          <ul className="space-y-2 text-xs text-gray-600">
            <li>
              <Link href="/profile" className="hover:text-gray-900 transition-colors">
                My Profile &amp; Orders
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-gray-900 transition-colors">
                Checkout
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-gray-900 transition-colors">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-7xl mt-10 pt-6 border-t border-[#EAE2D6] flex flex-col sm:flex-row items-center justify-between gap-2 text-[0.6875rem] text-gray-500">
        <p>© 2026 {brandName}. All rights reserved.</p>
        <p>Free shipping on orders above ₹999</p>
      </div>
    </footer>
  );
}
