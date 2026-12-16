"use client";

import Link from "next/link";
import {
  ArrowRight,
  Headphones,
  Home,
  RotateCcw,
  ShieldCheck,
  Shirt,
  Sparkles,
  Store,
  Tag,
  Truck,
  Watch,
  Footprints,
} from "lucide-react";
import { PRODUCTS_DATA } from "@/mock/products";
import ProductCard from "@/components/shop/ProductCard";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";

const CATEGORY_CARDS = [
  {
    name: "Apparel",
    count: "42+ Items",
    icon: Shirt,
    image:
      "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=500&h=500&fit=crop",
  },
  {
    name: "Home & Living",
    count: "28+ Items",
    icon: Home,
    image:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=500&h=500&fit=crop",
  },
  {
    name: "Electronics",
    count: "19+ Items",
    icon: Headphones,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
  },
  {
    name: "Accessories",
    count: "34+ Items",
    icon: Watch,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop",
  },
  {
    name: "Footwear",
    count: "16+ Items",
    icon: Footprints,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop",
  },
];

export default function StorefrontHomePage() {
  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor = theme?.primaryColor || "#2563EB";
  const radius = theme?.radius ?? 8;
  const brandName =
    !theme?.brandName || theme.brandName === "Digital Showroom"
      ? "Verve & Co."
      : theme.brandName;

  const bestsellers = PRODUCTS_DATA.filter((p) => p.status === "ACTIVE").slice(
    0,
    8
  );
  const newArrivals = PRODUCTS_DATA.filter((p) => p.status === "ACTIVE")
    .slice(-4)
    .reverse();
  const under599 = PRODUCTS_DATA.filter(
    (p) => p.status === "ACTIVE" && p.price <= 599
  ).slice(0, 4);
  const electronicsPicks = PRODUCTS_DATA.filter(
    (p) => p.status === "ACTIVE" && p.category === "Electronics"
  ).slice(0, 4);
  const homeLifestylePicks = PRODUCTS_DATA.filter(
    (p) =>
      p.status === "ACTIVE" &&
      (p.category === "Home & Living" || p.category === "Accessories")
  ).slice(0, 4);

  return (
    <div className="bg-white">
      {/* Contained Editorial Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-6 pb-8 sm:px-6 lg:px-8">
        <div
          className="relative overflow-hidden bg-gray-900 text-white"
          style={{ borderRadius: `${Math.max(radius, 12)}px` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&h=900&fit=crop"
            alt="Curated lifestyle storefront"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="relative px-6 py-16 sm:px-12 sm:py-24 lg:px-16 lg:py-28">
            <div className="max-w-2xl space-y-6">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold tracking-wide text-white/95 backdrop-blur-sm border border-white/20 bg-white/10"
              >
                <Sparkles className="h-3.5 w-3.5" />
                New Season Drop 2026
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08]">
                Crafted for Everyday Living.
              </h1>

              <p className="text-base sm:text-lg text-gray-200 leading-relaxed max-w-xl">
                Discover timeless apparel, handcrafted homeware, and modern tech
                essentials — designed to elevate your daily routine.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-white hover:opacity-95 transition-all"
                  style={{
                    backgroundColor: primaryColor,
                    borderRadius: `${radius}px`,
                  }}
                >
                  Shop Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/shop?category=Apparel"
                  className="inline-flex items-center gap-2 border border-white/30 bg-white/10 backdrop-blur-sm px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                  style={{ borderRadius: `${radius}px` }}
                >
                  Explore Apparel
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="border-b border-gray-100 bg-gray-50/70">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="flex items-center gap-3.5">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}
            >
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Free Express Shipping
              </p>
              <p className="text-xs text-gray-500">
                Complimentary delivery above ₹999
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}
            >
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                14-Day Easy Returns
              </p>
              <p className="text-xs text-gray-500">
                Instant doorstep pickup &amp; refunds
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}
            >
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                100% Secure Payments
              </p>
              <p className="text-xs text-gray-500">
                UPI, Cards, NetBanking &amp; COD
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: primaryColor }}
            >
              Explore Departments
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-sm font-semibold hover:underline"
            style={{ color: primaryColor }}
          >
            All Categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                href={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group relative aspect-[4/5] overflow-hidden border border-gray-200 bg-gray-900 shadow-xs transition-transform duration-300 hover:-translate-y-1"
                style={{ borderRadius: `${radius}px` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <div className="mb-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/20 backdrop-blur-xs">
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <p className="text-sm font-bold">{cat.name}</p>
                  <p className="text-[11px] text-white/75">{cat.count}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Bestsellers */}
      <section className="border-t border-gray-100 bg-gray-50/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: primaryColor }}
              >
                Curated Selection
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                Customer Bestsellers
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Our most-loved pieces, restocked weekly.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
              style={{ color: primaryColor }}
            >
              View All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {bestsellers.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                primaryColor={primaryColor}
                radius={radius}
              />
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: primaryColor }}
            >
              Fresh Drops
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
              New Arrivals
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Just landed in our store — explore the latest styles and essentials.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
            style={{ color: primaryColor }}
          >
            Shop New Arrivals
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {newArrivals.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              primaryColor={primaryColor}
              radius={radius}
            />
          ))}
        </div>
      </section>

      {/* Products Under ₹599 */}
      <section className="border-t border-gray-100 bg-[#FAF6F0]/55">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: primaryColor }}
              >
                Pocket-Friendly Picks
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                Products Under ₹599
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Everyday essentials and thoughtful gifts without stretching your budget.
              </p>
            </div>
            <Link
              href="/shop?maxPrice=599"
              className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
              style={{ color: primaryColor }}
            >
              View All Under ₹599
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {under599.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                primaryColor={primaryColor}
                radius={radius}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Trending in Electronics */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: primaryColor }}
            >
              Tech &amp; Audio
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
              Trending in Electronics
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Top-rated gadgets, audio gear, and everyday desk upgrades.
            </p>
          </div>
          <Link
            href="/shop?category=Electronics"
            className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
            style={{ color: primaryColor }}
          >
            Shop Electronics
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {electronicsPicks.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              primaryColor={primaryColor}
              radius={radius}
            />
          ))}
        </div>
      </section>

      {/* Promo Campaign Banner */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div
          className="relative overflow-hidden px-6 py-12 sm:px-14 sm:py-16 text-white shadow-md"
          style={{
            backgroundColor: primaryColor,
            borderRadius: `${Math.max(radius, 12)}px`,
          }}
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -left-12 -bottom-16 h-64 w-64 rounded-full bg-white/10" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
                <Tag className="h-3.5 w-3.5" />
                Festive Season Exclusive
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
                Flat 15% Off Your First Order
              </h2>
              <p className="text-sm sm:text-base text-white/90">
                Use code <strong className="underline">FESTIVE15</strong> at
                checkout on orders above ₹1,499.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 bg-white px-7 py-3.5 text-sm font-bold shadow-sm hover:bg-gray-50 transition-colors shrink-0"
              style={{ color: primaryColor, borderRadius: `${radius}px` }}
            >
              Claim Offer Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Home & Lifestyle Picks */}
      <section className="border-t border-gray-100 bg-gray-50/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: primaryColor }}
              >
                Curated Living
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                Home &amp; Lifestyle Favorites
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Warm accents, handcrafted ceramics, and carry-all essentials.
              </p>
            </div>
            <Link
              href="/shop?category=Home%20%26%20Living"
              className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
              style={{ color: primaryColor }}
            >
              Explore Home &amp; Living
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {homeLifestylePicks.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                primaryColor={primaryColor}
                radius={radius}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#EAE2D6] bg-[#FAF6F0] text-gray-700 px-4 sm:px-6 lg:px-8 py-12">
        <div className="mx-auto max-w-7xl grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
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
            </ul>
          </div>
        </div>

        <div className="mx-auto max-w-7xl mt-10 pt-6 border-t border-[#EAE2D6] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-gray-500">
          <p>© 2026 {brandName}. All rights reserved.</p>
          <p>Free shipping on orders above ₹999</p>
        </div>
      </footer>
    </div>
  );
}
