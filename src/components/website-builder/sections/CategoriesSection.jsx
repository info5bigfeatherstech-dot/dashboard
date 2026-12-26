"use client";

import Link from "next/link";
import {
  Shirt,
  Home,
  Headphones,
  Watch,
  Footprints,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

function getCategoryIcon(name) {
  const lower = name.toLowerCase();
  if (lower.includes("apparel") || lower.includes("fashion") || lower.includes("wear"))
    return Shirt;
  if (lower.includes("home") || lower.includes("living") || lower.includes("decor"))
    return Home;
  if (lower.includes("elec") || lower.includes("tech") || lower.includes("audio"))
    return Headphones;
  if (lower.includes("foot") || lower.includes("shoe")) return Footprints;
  if (lower.includes("watch") || lower.includes("accessor")) return Watch;
  return Sparkles;
}

export default function CategoriesSection({ props, theme, isLive = false }) {
  const categories = String(props.items || "Apparel, Home & Living, Accessories, Electronics")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const radius = `${theme.radius ?? 8}px`;
  const primaryColor = theme.primaryColor || "#2563EB";

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-12 border-t border-gray-100 bg-gray-50/40">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-8">
          <p
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: primaryColor }}
          >
            Browse Categories
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            {props.heading}
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categories.map((cat, idx) => {
            const Icon = getCategoryIcon(cat);
            const cardInner = (
              <div
                className="group flex flex-col items-center justify-center gap-3 border border-gray-200/90 bg-white p-6 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                style={{ borderRadius: radius }}
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-110"
                  style={{
                    backgroundColor: `${primaryColor}12`,
                    color: primaryColor,
                  }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{cat}</p>
                  <span className="mt-0.5 inline-flex items-center gap-0.5 text-[0.6875rem] font-medium text-gray-500 group-hover:text-gray-800">
                    Explore
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            );

            return isLive ? (
              <Link key={idx} href={`/shop?category=${encodeURIComponent(cat)}`}>
                {cardInner}
              </Link>
            ) : (
              <div key={idx}>{cardInner}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
