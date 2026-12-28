"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Heart,
  LogOut,
  MapPin,
  Menu,
  PackageCheck,
  Search,
  ShoppingBag,
  ShoppingCart,
  Store,
  User,
  X,
} from "lucide-react";
import toast from "@/lib/toast";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import { useShopStore } from "@/store/useShopStore";
import { useCustomerAuthStore } from "@/store/useCustomerAuthStore";
import { useCustomerLogout } from "@/hooks/useCustomerAuth";
import { useCategories } from "@/hooks/useCategories";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import CartDrawer from "@/components/shop/CartDrawer";
import SearchModal from "@/components/shop/SearchModal";
import BrandLogo from "@/components/shop/BrandLogo";
import { cn } from "@/lib/utils";

export default function ShopNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const cart = useShopStore((s) => s.cart);
  const wishlist = useShopStore((s) => s.wishlist);
  const openCart = useShopStore((s) => s.openCart);
  const isCustomerLoggedIn = useCustomerAuthStore((s) => s.isAuthenticated);
  const customerUser = useCustomerAuthStore((s) => s.user);
  const customerLogout = useCustomerLogout();
  const { data: categoriesRes } = useCategories();
  const navCategories =
    categoriesRes?.categories || categoriesRes?.data || [];

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;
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

  const rawLinks = Array.isArray(theme?.navLinks)
    ? theme.navLinks.filter(
        (l) => l?.href !== "/wishlist" && l?.href !== "/profile"
      )
    : [
        { href: "/", label: "Home" },
        { href: "/shop", label: "Shop" },
      ];
  const navLinks = rawLinks.some((l) => l?.href === "/contact")
    ? rawLinks
    : [...rawLinks, { href: "/contact", label: "Contact Us" }];

  return (
    <div className="sticky top-0 z-40">
      {/* Top Announcement Bar */}
      <div
        className="px-4 py-1.5 text-center text-[0.6875rem] font-medium tracking-wide text-white"
        style={{
          background: `linear-gradient(90deg, ${primaryColor} 0%, #0F3478 50%, ${primaryColor} 100%)`,
        }}
      >
        Free Express Shipping on orders above ₹999 &nbsp;•&nbsp;{" "}
        <span className="text-[#FF8A33] font-semibold">Use code FESTIVE15</span>{" "}
        for 15% Off
      </div>

      <header className="border-b border-gray-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 md:h-20 max-w-7xl items-center justify-between gap-2 sm:gap-6 px-3 sm:px-6 lg:px-8">
          {/* Left: Brand / Custom Logo */}
          <Link href="/" className="min-w-0 shrink-0 transition-opacity hover:opacity-90">
            <BrandLogo
              logoUrl={theme?.logoUrl}
              brandName={brandName}
              primaryColor={primaryColor}
            />
          </Link>

          {/* Center: Search Bar */}
          <div className="hidden md:flex flex-1 justify-center max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex w-full items-center justify-between gap-2 rounded-full border border-gray-200 bg-gray-50/80 px-4 py-2 text-left text-xs text-gray-500 hover:border-gray-300 hover:bg-white transition-all cursor-pointer"
              aria-label="Search catalog"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                <span className="truncate">Search products, brands...</span>
              </span>
              <kbd className="hidden lg:inline-flex items-center rounded border border-gray-200 bg-white px-1.5 py-0.5 text-[0.625rem] font-medium text-gray-400">
                Ctrl K
              </kbd>
            </button>
          </div>

          {/* Right: Nav Links + Action Icons */}
          <div className="flex items-center gap-4 lg:gap-6 shrink-0">
            <nav className="hidden md:flex items-center gap-5">
              {navLinks.map((link, idx) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                const isShopLink =
                  link.href === "/shop" ||
                  String(link.label || "").toLowerCase() === "shop";

                if (isShopLink) {
                  return (
                    <div
                      key={`${link.href}-${idx}`}
                      className="relative group/shop"
                    >
                      <Link
                        href={link.href || "/shop"}
                        className={cn(
                          "group relative inline-flex items-center gap-1 py-1.5 text-sm font-medium transition-colors whitespace-nowrap",
                          active
                            ? "text-gray-900 font-semibold"
                            : "text-gray-500 hover:text-gray-900"
                        )}
                        style={active ? { color: primaryColor } : undefined}
                      >
                        {link.label}
                        <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover/shop:rotate-180" />
                        <span
                          className={cn(
                            "absolute bottom-0 left-0 h-0.5 rounded-full transition-all duration-200",
                            active ? "w-full" : "w-0 group-hover:w-full"
                          )}
                          style={{
                            backgroundColor: active ? primaryColor : "#FF6B00",
                          }}
                        />
                      </Link>

                      <div className="invisible opacity-0 translate-y-1 group-hover/shop:visible group-hover/shop:opacity-100 group-hover/shop:translate-y-0 transition-all duration-150 absolute left-0 top-full pt-2 z-50">
                        <div className="w-56 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg">
                          <Link
                            href="/shop"
                            className="block rounded-lg px-3 py-2 text-xs font-semibold text-gray-900 hover:bg-gray-100 transition-colors"
                          >
                            All Products
                          </Link>
                          {navCategories.map((cat) => {
                            const slug = cat.slug || cat._id || cat.name;
                            return (
                              <Link
                                key={cat._id || slug}
                                href={`/shop?category=${encodeURIComponent(slug)}`}
                                className="block rounded-lg px-3 py-2 text-xs text-gray-700 hover:bg-gray-100 hover:text-gray-900 capitalize transition-colors truncate"
                              >
                                {cat.name}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <Link
                    key={`${link.href}-${idx}`}
                    href={link.href || "/"}
                    className={cn(
                      "group relative py-1.5 text-sm font-medium transition-colors whitespace-nowrap",
                      active
                        ? "text-gray-900 font-semibold"
                        : "text-gray-500 hover:text-gray-900"
                    )}
                    style={active ? { color: primaryColor } : undefined}
                  >
                    {link.label}
                    <span
                      className={cn(
                        "absolute bottom-0 left-0 h-0.5 rounded-full transition-all duration-200",
                        active ? "w-full" : "w-0 group-hover:w-full"
                      )}
                      style={{
                        backgroundColor: active ? primaryColor : "#FF6B00",
                      }}
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="hidden md:block h-5 w-px bg-gray-200" />

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex md:hidden h-9 w-9 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
                aria-label="Search catalog"
                title="Search (Ctrl+K)"
              >
                <Search className="h-[1.125rem] w-[1.125rem]" />
              </button>

            <Link
              href="/wishlist"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="h-[1.125rem] w-[1.125rem]" />
              {wishlistCount > 0 && (
                <span
                  className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[0.625rem] font-bold text-white"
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
              <ShoppingBag className="h-[1.125rem] w-[1.125rem]" />
              {cartCount > 0 && (
                <span
                  className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[0.625rem] font-bold text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  {cartCount}
                </span>
              )}
            </button>

            {isCustomerLoggedIn ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  className="flex h-9 w-9 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer outline-none"
                  aria-label="Profile menu"
                  title="My Account"
                >
                  <User className="h-[1.125rem] w-[1.125rem]" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={8}
                  className="w-56 bg-white p-1.5 shadow-lg border border-gray-200 rounded-xl"
                >
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="px-2.5 py-2">
                      <p className="text-xs font-bold text-gray-900 truncate">
                        {customerUser?.name || "My Account"}
                      </p>
                      {customerUser?.email && (
                        <p className="text-[0.6875rem] font-normal text-gray-500 truncate">
                          {customerUser.email}
                        </p>
                      )}
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => router.push("/profile?tab=profile")}
                    className="flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium cursor-pointer rounded-lg"
                  >
                    <User className="h-3.5 w-3.5 text-gray-500" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => router.push("/profile?tab=addresses")}
                    className="flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium cursor-pointer rounded-lg"
                  >
                    <MapPin className="h-3.5 w-3.5 text-gray-500" />
                    Addresses
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => router.push("/profile?tab=orders")}
                    className="flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium cursor-pointer rounded-lg"
                  >
                    <PackageCheck className="h-3.5 w-3.5 text-gray-500" />
                    Order History
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => router.push("/profile?tab=wishlist")}
                    className="flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium cursor-pointer rounded-lg"
                  >
                    <Heart className="h-3.5 w-3.5 text-gray-500" />
                    Wishlist
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => router.push("/profile?tab=cart")}
                    className="flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium cursor-pointer rounded-lg"
                  >
                    <ShoppingCart className="h-3.5 w-3.5 text-gray-500" />
                    Cart
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      customerLogout.mutate(undefined, {
                        onSettled: () => {
                          toast.success("Logged out");
                          router.push("/login?redirect=/profile");
                        },
                      });
                    }}
                    className="flex items-center gap-2.5 px-2.5 py-2 text-xs font-semibold text-red-600 focus:text-red-600 cursor-pointer rounded-lg"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity ml-1"
                style={{ backgroundColor: primaryColor }}
              >
                Sign In
              </Link>
            )}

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
      <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
