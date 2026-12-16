"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PRODUCTS_DATA } from "@/mock/products";
import ProductCard from "@/components/shop/ProductCard";

export default function FeaturedProductsSection({ props, theme, isLive = false }) {
  const radius = `${theme.radius ?? 8}px`;
  const primaryColor = theme.primaryColor || "#2563EB";
  const cols =
    props.variant === "2-col"
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";

  const featuredProducts = PRODUCTS_DATA.filter((p) => p.status === "ACTIVE").slice(
    0,
    props.variant === "2-col" ? 4 : 8
  );

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-12 sm:py-14 border-t border-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div className={isLive ? "text-left" : "text-center w-full"}>
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: primaryColor }}
            >
              Curated Selection
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
              {props.heading}
            </h2>
            {props.subheading && (
              <p className="text-sm text-gray-500 mt-1">{props.subheading}</p>
            )}
          </div>
          {isLive && (
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline shrink-0"
              style={{ color: primaryColor }}
            >
              View All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {isLive ? (
          <div className={`grid ${cols} gap-4 sm:gap-5`}>
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                primaryColor={primaryColor}
                radius={theme.radius ?? 8}
              />
            ))}
          </div>
        ) : (
          <div className={`grid ${cols} gap-4`}>
            {featuredProducts.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="border border-gray-200 bg-white p-3"
                style={{ borderRadius: radius }}
              >
                <div
                  className="h-28 bg-gray-100 mb-2.5 overflow-hidden flex items-center justify-center text-xs text-gray-400"
                  style={{ borderRadius: radius }}
                >
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    "Product Image"
                  )}
                </div>
                <p className="text-xs font-semibold text-gray-900 truncate">
                  {item.name}
                </p>
                <p
                  className="text-xs font-medium mt-0.5"
                  style={{ color: primaryColor }}
                >
                  ₹{Number(item.price).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
