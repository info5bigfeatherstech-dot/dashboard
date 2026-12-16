"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { PRODUCTS_DATA } from "@/mock/products";
import { useShopStore } from "@/store/useShopStore";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import ProductCard from "@/components/shop/ProductCard";
import { cn } from "@/lib/utils";

function ProductDetailContent({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const product = PRODUCTS_DATA.find((p) => p.id === id);

  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor = theme?.primaryColor || "#2563EB";
  const radius = theme?.radius ?? 8;

  const addToCart = useShopStore((s) => s.addToCart);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const wishlist = useShopStore((s) => s.wishlist);

  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">Product not found</h1>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
          style={{ color: primaryColor }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Shop
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);
  const isOutOfStock = product.status === "OUT-OF-STOCK" || product.stock === 0;
  const related = PRODUCTS_DATA.filter(
    (p) =>
      p.id !== product.id &&
      p.category === product.category &&
      p.status !== "DRAFT"
  ).slice(0, 4);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
    toast.success(`Added ${quantity} × ${product.name} to cart`);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
    router.push("/checkout");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-14">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-gray-500">
        <Link href="/" className="hover:text-gray-900">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-gray-900">
          Shop
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${encodeURIComponent(product.category)}`}
          className="hover:text-gray-900"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="font-medium text-gray-900 truncate">
          {product.name}
        </span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 items-start">
        {/* Product Gallery */}
        <div
          className="aspect-square overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center shadow-xs"
          style={{ borderRadius: `${Math.max(radius, 12)}px` }}
        >
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-gray-400">
              <Package className="h-14 w-14" />
              <span className="text-xs">{product.category}</span>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-block rounded-full px-3 py-0.5 text-xs font-semibold"
                style={{
                  backgroundColor: `${primaryColor}15`,
                  color: primaryColor,
                }}
              >
                {product.category}
              </span>
              <div className="flex items-center gap-1 text-amber-400 text-xs">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current" />
                ))}
                <span className="ml-1 font-medium text-gray-600">4.8 (124 reviews)</span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-gray-900">
              {product.name}
            </h1>
            {product.subtitle && (
              <p className="text-sm sm:text-base text-gray-500">
                {product.subtitle}
              </p>
            )}
          </div>

          <div className="flex items-baseline gap-3 border-y border-gray-100 py-4">
            <span className="text-3xl font-bold text-gray-900">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </span>
            <span className="text-xs text-gray-400">Inclusive of all taxes</span>
            <span className="ml-auto text-xs font-mono text-gray-400">
              {product.sku}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            {isOutOfStock ? (
              <span className="rounded-full bg-red-50 px-3 py-1 font-semibold text-red-700">
                Currently Out of Stock
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 font-semibold text-green-700">
                <Check className="h-3.5 w-3.5" />
                In Stock — {product.stock} ready to ship
              </span>
            )}
          </div>

          {/* Quantity & CTAs */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                Quantity
              </span>
              <div className="inline-flex items-center rounded-lg border border-gray-200 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-10 w-10 items-center justify-center text-gray-600 hover:bg-gray-50"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-10 w-10 items-center justify-center text-gray-600 hover:bg-gray-50"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className={cn(
                  "flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white transition-all",
                  isOutOfStock
                    ? "bg-gray-300 cursor-not-allowed"
                    : "hover:opacity-90 active:scale-[0.99] cursor-pointer shadow-sm"
                )}
                style={{
                  backgroundColor: isOutOfStock ? undefined : primaryColor,
                  borderRadius: `${radius}px`,
                }}
              >
                <ShoppingBag className="h-4 w-4" />
                {isOutOfStock ? "Out of Stock" : "Add to Cart"}
              </button>

              {!isOutOfStock && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex-1 inline-flex items-center justify-center gap-2 border border-gray-900 bg-gray-900 px-6 py-3.5 text-sm font-semibold text-white hover:bg-gray-800 transition-colors cursor-pointer"
                  style={{ borderRadius: `${radius}px` }}
                >
                  <Zap className="h-4 w-4" />
                  Buy Now
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  toggleWishlist(product.id);
                  toast.success(
                    isWishlisted ? "Removed from wishlist" : "Saved to wishlist"
                  );
                }}
                className={cn(
                  "inline-flex items-center justify-center gap-2 border px-4 py-3.5 text-sm font-medium transition-colors cursor-pointer",
                  isWishlisted
                    ? "border-red-200 bg-red-50 text-red-600"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                )}
                style={{ borderRadius: `${radius}px` }}
                aria-label="Toggle wishlist"
              >
                <Heart
                  className={cn("h-4 w-4", isWishlisted && "fill-current")}
                />
              </button>
            </div>
          </div>

          {/* Delivery & Guarantees */}
          <div
            className="grid gap-3 sm:grid-cols-3 border border-gray-200 bg-gray-50/70 p-4 text-xs"
            style={{ borderRadius: `${radius}px` }}
          >
            <div className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 text-gray-600 shrink-0" />
              <span className="text-gray-700">Free delivery above ₹999</span>
            </div>
            <div className="flex items-center gap-2.5">
              <RotateCcw className="h-4 w-4 text-gray-600 shrink-0" />
              <span className="text-gray-700">14-day easy returns</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-gray-600 shrink-0" />
              <span className="text-gray-700">Quality assured</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="border-t border-gray-200 pt-10 space-y-5">
          <h2 className="text-xl font-bold text-gray-900">You May Also Like</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                primaryColor={primaryColor}
                radius={radius}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductDetailPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-gray-500">
          Loading product...
        </div>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
