"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Package, Star } from "lucide-react";
import { toast } from "sonner";
import { useShopStore } from "@/store/useShopStore";
import { cn } from "@/lib/utils";

export default function ProductCard({ product, primaryColor = "#0B245B", radius = 8 }) {
  const effectivePrimary =
    !primaryColor || primaryColor === "#2563EB" ? "#0B245B" : primaryColor;
  const addToCart = useShopStore((s) => s.addToCart);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const wishlist = useShopStore((s) => s.wishlist);

  const isWishlisted = wishlist.includes(product.id);
  const isOutOfStock = product.status === "OUT-OF-STOCK" || product.stock === 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1);
    toast.success(`${product.name} added to cart`);
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
    toast.success(
      isWishlisted ? "Removed from wishlist" : "Saved to wishlist"
    );
  };

  return (
    <div
      className="group flex flex-col border border-gray-200/90 bg-white overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
      style={{ borderRadius: `${radius}px` }}
    >
      <Link
        href={`/product/${product.id}`}
        className="relative block aspect-[4/4] bg-gray-100 overflow-hidden"
      >
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-gray-50 to-gray-100 text-gray-400">
            <Package className="h-9 w-9 stroke-[1.5]" />
            <span className="text-[11px] font-medium">{product.category}</span>
          </div>
        )}

        {/* Wishlist button */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          className={cn(
            "absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm backdrop-blur-xs transition-all hover:scale-105",
            isWishlisted ? "text-red-500" : "text-gray-600 hover:text-gray-900"
          )}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={cn("h-4 w-4", isWishlisted && "fill-current")} />
        </button>

        {/* Status badge */}
        {isOutOfStock ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-gray-900/85 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
            Sold Out
          </span>
        ) : (
          product.stock <= 15 && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-amber-500/95 px-2.5 py-0.5 text-[10px] font-semibold text-white">
              Low Stock
            </span>
          )
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            {product.category}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-amber-500">
            <Star className="h-3 w-3 fill-current" />
            <span className="text-gray-600">4.8</span>
          </span>
        </div>

        <Link
          href={`/product/${product.id}`}
          className="mt-1 text-sm font-semibold text-gray-900 line-clamp-1 hover:underline"
        >
          {product.name}
        </Link>
        {product.subtitle && (
          <p className="mt-0.5 text-xs text-gray-500 line-clamp-1">
            {product.subtitle}
          </p>
        )}

        <div className="mt-auto pt-3.5 flex items-center justify-between gap-2 border-t border-gray-100">
          <span className="text-base font-bold text-gray-900">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </span>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white transition-all",
              isOutOfStock
                ? "bg-gray-300 cursor-not-allowed"
                : "hover:opacity-90 active:scale-95 cursor-pointer shadow-xs"
            )}
            style={{
              backgroundColor: isOutOfStock ? undefined : effectivePrimary,
              borderRadius: `${Math.min(radius, 8)}px`,
            }}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {isOutOfStock ? "Sold Out" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
