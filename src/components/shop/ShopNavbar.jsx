"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Store,
  User,
  X,
} from "lucide-react";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import { useShopStore } from "@/store/useShopStore";
import CartDrawer from "@/components/shop/CartDrawer";
import { cn } from "@/lib/utils";

export default function ShopNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const cart = useShopStore((s) => s.cart);
  const wishlist = useShopStore((s) => s.wishlist);
  const openCart = useShopStore((s) => s.openCart);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;
  const primaryColor = theme?.primaryColor || "#2563EB";
  const brandName =
    !theme?.brandName || theme.brandName === "Digital Showroom"
      ? "Verve & Co."
      : theme.brandName;

  const navLinks = Array.isArray(theme?.navLinks)
    ? theme.navLinks
    : [
        { href: "/", label: "Home" },
        { href: "/shop", label: "Shop" },
        { href: "/wishlist", label: "Wishlist" },
        { href: "/profile", label: "Profile" },
      ];

  return (
    <div className="sticky top-0 z-40">
      {/* Top Announcement Bar */}
      <div
        className="px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-white"
        style={{ backgroundColor: primaryColor }}
      >
        Free Express Shipping on orders above ₹999 &nbsp;•&nbsp; Easy 14-Day Returns
      </div>

      <header className="border-b border-gray-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand / Custom Logo */}
          <Link href="/" className="flex items-center gap-2.5 min-w-0 group">
            {theme?.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={theme.logoUrl}
                alt={brandName}
                className="h-9 w-auto max-w-[140px] object-contain"
              />
            ) : (
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white shadow-xs transition-transform group-hover:scale-105"
                style={{ backgroundColor: primaryColor }}
              >
                <Store className="h-4 w-4" />
              </div>
            )}
            <span className="truncate text-base sm:text-lg font-bold tracking-tight text-gray-900">
              {brandName}
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((link, idx) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={`${link.href}-${idx}`}
                  href={link.href || "/"}
                  className={cn(
                    "relative py-1 text-sm font-medium transition-colors",
                    active
                      ? "text-gray-900"
                      : "text-gray-500 hover:text-gray-900"
                  )}
                  style={active ? { color: primaryColor } : undefined}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/shop"
              className="flex h-9 w-9 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
              aria-label="Search catalog"
              title="Browse & Search"
            >
              <Search className="h-[18px] w-[18px]" />
            </Link>

            <Link
              href="/wishlist"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="h-[18px] w-[18px]" />
              {wishlistCount > 0 && (
                <span
                  className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openCart}
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
              aria-label="Open Shopping Cart"
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              {cartCount > 0 && (
                <span
                  className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  {cartCount}
                </span>
              )}
            </button>

            <Link
              href="/profile"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
              aria-label="Profile"
            >
              <User className="h-[18px] w-[18px]" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-md text-gray-700 hover:bg-gray-100 md:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="border-t border-gray-200 bg-white px-4 py-3 space-y-1 md:hidden">
            {navLinks.map((link, idx) => (
              <Link
                key={`${link.href}-${idx}`}
                href={link.href || "/"}
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                {link.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openCart();
              }}
              className="block w-full text-left rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Cart ({cartCount})
            </button>
          </div>
        )}
      </header>
      <CartDrawer />
    </div>
  );
}
