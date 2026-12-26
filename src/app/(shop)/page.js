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
import { useProductsByCategory } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import ProductCard from "@/components/shop/ProductCard";
import BrandLogo from "@/components/shop/BrandLogo";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";

const CATEGORY_CARDS = [
  { name: "Apparel", count: "42+ Items", icon: Shirt, image: "" },
  { name: "Home & Living", count: "28+ Items", icon: Home, image: "" },
  { name: "Electronics", count: "19+ Items", icon: Headphones, image: "" },
  { name: "Accessories", count: "34+ Items", icon: Watch, image: "" },
  { name: "Footwear", count: "16+ Items", icon: Footprints, image: "" },
];

function CategoryProductSection({
  slug,
  eyebrow,
  title,
  subtitle,
  primaryColor,
  radius,
  bgClass = "",
  limit = 8,
}) {
  const { data, isLoading } = useProductsByCategory({
    slug,
    page: 1,
    limit,
  });

  const products = Array.isArray(data?.products)
    ? data.products
    : Array.isArray(data?.data)
    ? data.data
    : [];

  return (
    <section className={`border-t border-gray-100 ${bgClass}`}>
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: primaryColor }}
            >
              {eyebrow}
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
            )}
          </div>
          <Link
            href={`/shop?category=${encodeURIComponent(slug)}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
            style={{ color: primaryColor }}
          >
            View All {title}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {Array.from({ length: Math.min(limit, 4) }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-lg border border-gray-200 bg-gray-100"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                primaryColor={primaryColor}
                radius={radius}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function StorefrontHomePage() {
  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor =
    !theme?.primaryColor || theme.primaryColor === "#2563EB"
      ? "#0B245B"
      : theme.primaryColor;
  const accentColor = "#FF6B00";
  const radius = theme?.radius ?? 8;
  const brandName =
    !theme?.brandName ||
    theme.brandName === "Digital Showroom" ||
    theme.brandName === "Verve & Co."
      ? "DigiVentureX"
      : theme.brandName;

  const { data: categoriesRes } = useCategories();
  const apiCategories = Array.isArray(categoriesRes?.categories)
    ? categoriesRes.categories
    : CATEGORY_CARDS;

  return (
    <div className="bg-white">
      {/* Contained Editorial Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-6 pb-8 sm:px-6 lg:px-8">
        <div
          className="relative overflow-hidden bg-gradient-to-br from-[#0B245B] via-[#102F73] to-[#081A42] text-white"
          style={{ borderRadius: `${Math.max(radius, 12)}px` }}
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#FF6B00]/20 blur-2xl" />
          <div className="pointer-events-none absolute -left-16 -bottom-24 h-64 w-64 rounded-full bg-sky-400/15 blur-2xl" />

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
                    backgroundColor: accentColor,
                    borderRadius: `${radius}px`,
                  }}
                >
                  Shop Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/shop?category=Apparel"
                  className="inline-flex items-center gap-2 border border-white/30 bg-[#0B245B]/80 backdrop-blur-sm px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#0B245B] transition-colors"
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
          {apiCategories.slice(0, 10).map((cat) => {
            const matchedFallback = CATEGORY_CARDS.find(
              (c) => c.name.toLowerCase() === cat.name?.toLowerCase()
            );
            const Icon = matchedFallback?.icon || Sparkles;
            const imgSrc =
              typeof cat.image === "string"
                ? cat.image
                : cat.cardImage?.url || cat.image?.url || "";
            return (
              <Link
                key={cat._id || cat.name}
                href={`/shop?category=${encodeURIComponent(cat.slug || cat.name)}`}
                className="group relative aspect-[4/3] overflow-hidden border border-gray-200 bg-gradient-to-br from-[#0B245B] to-[#133A8A] shadow-xs transition-transform duration-300 hover:-translate-y-1"
                style={{ borderRadius: `${radius}px` }}
              >
                {imgSrc && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imgSrc}
                    alt={cat.name}
                    className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-110"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <div className="mb-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/20 backdrop-blur-xs">
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <p className="text-sm font-bold">{cat.name}</p>
                  <p className="text-[11px] text-white/75">
                    {cat.count || "Explore"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Section 1: Home & Kitchen */}
      <CategoryProductSection
        slug="home-and-kitchen"
        eyebrow="Curated Selection"
        title="Home & Kitchen"
        subtitle="Everyday home essentials and kitchen favorites."
        primaryColor={primaryColor}
        radius={radius}
        bgClass="bg-gray-50/40"
        limit={8}
      />

      {/* Section 2: Smart Life Gadgets */}
      <CategoryProductSection
        slug="smart-life-gadgets"
        eyebrow="Tech & Audio"
        title="Smart Life Gadgets"
        subtitle="Trending smart accessories and daily tech upgrades."
        primaryColor={primaryColor}
        radius={radius}
        limit={4}
      />

      {/* Section 3: Beauty & Personal Care */}
      <CategoryProductSection
        slug="beauty-and-personal-care"
        eyebrow="Self-Care Picks"
        title="Beauty & Personal Care"
        subtitle="Top grooming, skincare, and personal care essentials."
        primaryColor={primaryColor}
        radius={radius}
        bgClass="bg-[#FAF6F0]/55"
        limit={8}
      />

      {/* Section 4: Baby Items */}
      <CategoryProductSection
        slug="baby-items"
        eyebrow="Kids & Family"
        title="Baby & Kids Favorites"
        subtitle="Safe, playful, and practical picks for little ones."
        primaryColor={primaryColor}
        radius={radius}
        limit={4}
      />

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
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-bold text-white shadow-sm hover:opacity-95 transition-opacity shrink-0"
              style={{ backgroundColor: accentColor, borderRadius: `${radius}px` }}
            >
              Claim Offer Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 5: Car Accessories */}
      <CategoryProductSection
        slug="car-accessories"
        eyebrow="On The Road"
        title="Car Accessories"
        subtitle="Smart travel gear, chargers, and vehicle organizers."
        primaryColor={primaryColor}
        radius={radius}
        bgClass="bg-gray-50/40"
        limit={4}
      />

      {/* Footer */}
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

        <div className="mx-auto max-w-7xl mt-10 pt-6 border-t border-[#EAE2D6] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-gray-500">
          <p>© 2026 {brandName}. All rights reserved.</p>
          <p>Free shipping on orders above ₹999</p>
        </div>
      </footer>
    </div>
  );
}
