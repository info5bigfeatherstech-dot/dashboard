"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Copy,
  Heart,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  Truck,
  Zap,
} from "lucide-react";
import { toast } from "@/lib/toast";
import {
  useProduct,
  useProductReviews,
  useProductsByCategory,
  usePublicCoupons,
} from "@/hooks/useProducts";
import {
  useAddToCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from "@/hooks/useCart";
import { useToggleWishlist } from "@/hooks/useWishlist";
import { useShopStore } from "@/store/useShopStore";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import ProductCard from "@/components/shop/ProductCard";
import OutOfStockNotifyForm from "@/components/shop/OutOfStockNotifyForm";
import { cn } from "@/lib/utils";

function ProductDetailContent({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: productRes, isLoading } = useProduct(id);
  const product = productRes?.data;

  const { data: relatedRes } = useProductsByCategory({
    slug: product?.categorySlug || "",
    page: 1,
    limit: 8,
  });
  const { data: reviewsRes } = useProductReviews(product?._id);
  const { data: couponsRes } = usePublicCoupons();

  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor =
    !theme?.primaryColor || theme.primaryColor === "#2563EB"
      ? "#0B245B"
      : theme.primaryColor;
  const accentColor = "#FF6B00";
  const radius = theme?.radius ?? 8;

  const addToCartMutation = useAddToCart();
  const updateCartItemMutation = useUpdateCartItem();
  const removeCartItemMutation = useRemoveCartItem();
  const toggleWishlistMutation = useToggleWishlist();
  const wishlist = useShopStore((s) => s.wishlist);
  const cart = useShopStore((s) => s.cart);
  const openCart = useShopStore((s) => s.openCart);

  const [quantity, setQuantity] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(null);

  if (isLoading && !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-gray-500">
        Loading product details...
      </div>
    );
  }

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

  const variants = Array.isArray(product.variants) ? product.variants : [];
  const activeVariant =
    variants.find((v) => (v._id || v.id) === selectedVariantId) ||
    variants[0] ||
    null;
  const getVariantLabel = (v) =>
    v?.label ||
    (Array.isArray(v?.attributes) && v.attributes.length > 0
      ? v.attributes
          .map((a) => a?.value || a?.name)
          .filter(Boolean)
          .join(" / ")
      : "") ||
    v?.sku ||
    "Standard";
  const showVariantSelector =
    variants.length > 1 ||
    (variants.length === 1 &&
      Boolean(
        variants[0]?.label ||
          (Array.isArray(variants[0]?.attributes) &&
            variants[0].attributes.length > 0)
      ));

  const galleryImages =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : product.image
      ? [product.image]
      : [];
  const currentImage = galleryImages[activeImageIdx] || galleryImages[0] || "";

  const rawVariantPrice = activeVariant?.price;
  const displayPrice = Number(
    (rawVariantPrice && typeof rawVariantPrice === "object"
      ? rawVariantPrice.current ?? rawVariantPrice.sale ?? rawVariantPrice.base
      : rawVariantPrice) ??
      activeVariant?.finalPrice ??
      product.price ??
      0
  );
  const rawMrp = Number(
    (rawVariantPrice && typeof rawVariantPrice === "object"
      ? rawVariantPrice.base
      : undefined) ??
      product.mrp ??
      Math.round(displayPrice * 1.25)
  );
  const mrp = Number.isFinite(rawMrp) ? rawMrp : 0;
  const discountPct =
    mrp > displayPrice ? Math.round(((mrp - displayPrice) / mrp) * 100) : 0;
  const effectiveStock =
    activeVariant?.inventory?.quantity ?? activeVariant?.stock ?? product.stock;

  const productSlug = product.slug || product.id;
  const productId = product._id || product.id;
  const cartItem = cart.find(
    (item) =>
      item.id === productId ||
      item.productId === productId ||
      item.productSlug === productSlug
  );
  const isInCart = Boolean(cartItem);
  const isWishlisted =
    wishlist.includes(productSlug) || wishlist.includes(product.id);
  const isOutOfStock = product.status === "OUT-OF-STOCK" || effectiveStock === 0;

  const allProducts = Array.isArray(relatedRes?.products)
    ? relatedRes.products
    : Array.isArray(relatedRes?.data)
    ? relatedRes.data
    : [];

  const related = allProducts
    .filter((p) => p.id !== product.id && p.status !== "DRAFT")
    .slice(0, 4);

  const reviews = reviewsRes?.reviews || [];
  const avgRating = reviewsRes?.summary?.averageRating || 4.8;
  const coupons = couponsRes?.coupons || [];

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCartMutation.mutate(
      {
        productId: product._id || product.id,
        productSlug: product.slug || product.id,
        variantId: activeVariant?._id || activeVariant?.id,
        quantity,
        product: { ...product, price: displayPrice },
      },
      {
        onSuccess: () => {
          toast.success(`Added ${quantity} × ${product.name} to cart`);
        },
      }
    );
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
        {/* Product Image Gallery */}
        <div className="space-y-3">
          <div
            className="group relative aspect-square overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center shadow-xs"
            style={{ borderRadius: `${Math.max(radius, 12) / 16}rem` }}
          >
            {currentImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={currentImage}
                alt={product.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-400">
                <Package className="h-14 w-14" />
                <span className="text-xs">{product.category}</span>
              </div>
            )}
            {discountPct > 0 && (
              <span
                className="absolute left-3.5 top-3.5 rounded-full px-3 py-1 text-xs font-bold text-white shadow-xs"
                style={{ backgroundColor: accentColor }}
              >
                {discountPct}% OFF
              </span>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {galleryImages.map((imgSrc, idx) => (
                <button
                  key={`${imgSrc}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={cn(
                    "h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-gray-100 cursor-pointer transition-all",
                    idx === activeImageIdx
                      ? "border-[#0B245B] shadow-xs"
                      : "border-gray-200 opacity-75 hover:opacity-100"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt={`${product.name} view ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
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
                <span className="ml-1 font-medium text-gray-600">
                  {avgRating} ({reviews.length || 3} reviews)
                </span>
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

          <div className="flex flex-wrap items-baseline gap-3 border-y border-gray-100 py-4">
            <span className="text-3xl font-bold text-gray-900">
              ₹{Number(displayPrice).toLocaleString("en-IN")}
            </span>
            {mrp > displayPrice && (
              <span className="text-base text-gray-400 line-through">
                ₹{Number(mrp).toLocaleString("en-IN")}
              </span>
            )}
            <span className="text-xs text-gray-400">Inclusive of all taxes</span>
            <span className="ml-auto text-xs font-mono text-gray-400">
              {product.sku}
            </span>
          </div>

          {/* Variants */}
          {showVariantSelector && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                Select Option
              </p>
              <div className="flex flex-wrap gap-2">
                {variants.map((v, idx) => {
                  const vid = v._id || v.id || idx;
                  const selected = (activeVariant?._id || activeVariant?.id) === vid;
                  return (
                    <button
                      key={vid}
                      type="button"
                      onClick={() => setSelectedVariantId(vid)}
                      className={cn(
                        "rounded-lg border px-4 py-2 text-xs font-semibold transition-all cursor-pointer",
                        selected
                          ? "border-2 text-white shadow-xs"
                          : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                      )}
                      style={
                        selected
                          ? {
                              backgroundColor: primaryColor,
                              borderColor: primaryColor,
                            }
                          : undefined
                      }
                    >
                      {getVariantLabel(v)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Available Coupons */}
          {coupons.length > 0 && (
            <div
              className="border border-dashed border-orange-300 bg-orange-50/60 p-3.5 space-y-2"
              style={{ borderRadius: `${radius / 16}rem` }}
            >
              {coupons.map((c) => (
                <div
                  key={c.code}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 text-gray-800">
                    <Tag className="h-3.5 w-3.5 text-[#FF6B00] shrink-0" />
                    <span>
                      <strong>{c.code}</strong> — {c.description}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(c.code);
                      toast.success(`Copied ${c.code}`);
                    }}
                    className="inline-flex items-center gap-1 rounded border border-orange-200 bg-white px-2 py-1 text-[0.6875rem] font-semibold text-[#FF6B00] hover:bg-orange-50 cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                    Copy
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 text-xs">
            {isOutOfStock ? (
              <span className="rounded-full bg-red-50 px-3 py-1 font-semibold text-red-700">
                Currently Out of Stock
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 font-semibold text-green-700">
                <Check className="h-3.5 w-3.5" />
                In Stock — {effectiveStock} ready to ship
              </span>
            )}
          </div>

          {/* Quantity & CTAs */}
          <div className="space-y-4">
            {!isInCart && !isOutOfStock && (
              <div className="flex items-center gap-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-lg border border-gray-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-10 w-10 items-center justify-center text-gray-600 hover:bg-gray-50 cursor-pointer"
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
                    className="flex h-10 w-10 items-center justify-center text-gray-600 hover:bg-gray-50 cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              {isInCart && !isOutOfStock ? (
                <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div
                    className="inline-flex items-center justify-between sm:justify-start overflow-hidden text-white shadow-sm"
                    style={{
                      backgroundColor: accentColor,
                      borderRadius: `${radius / 16}rem`,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        const pid = cartItem.productId || productId;
                        const vid =
                          cartItem.variantId ||
                          activeVariant?._id ||
                          activeVariant?.id;
                        if (cartItem.quantity <= 1) {
                          removeCartItemMutation.mutate({
                            productId: pid,
                            variantId: vid,
                          });
                          toast.success(`${product.name} removed from cart`);
                        } else {
                          updateCartItemMutation.mutate({
                            productId: pid,
                            variantId: vid,
                            quantity: cartItem.quantity - 1,
                          });
                        }
                      }}
                      className="flex h-12 w-12 items-center justify-center hover:bg-black/15 transition-colors cursor-pointer"
                      aria-label="Decrease cart quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-12 text-center text-sm font-bold tabular-nums">
                      {cartItem.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCartItemMutation.mutate({
                          productId: cartItem.productId || productId,
                          variantId:
                            cartItem.variantId ||
                            activeVariant?._id ||
                            activeVariant?.id,
                          quantity: cartItem.quantity + 1,
                        })
                      }
                      className="flex h-12 w-12 items-center justify-center hover:bg-black/15 transition-colors cursor-pointer"
                      aria-label="Increase cart quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={openCart}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer shadow-sm"
                    style={{
                      backgroundColor: primaryColor,
                      borderRadius: `${radius / 16}rem`,
                    }}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    In Cart ({cartItem.quantity}) — View Cart
                  </button>
                </div>
              ) : (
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
                    borderRadius: `${radius / 16}rem`,
                  }}
                >
                  <ShoppingBag className="h-4 w-4" />
                  {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  toggleWishlistMutation.mutate({
                    productSlug,
                    variantId: activeVariant?._id || activeVariant?.id,
                    currentlyWishlisted: isWishlisted,
                  });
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
                style={{ borderRadius: `${radius / 16}rem` }}
                aria-label="Toggle wishlist"
              >
                <Heart
                  className={cn("h-4 w-4", isWishlisted && "fill-current")}
                />
              </button>
            </div>

            {isOutOfStock && (
              <OutOfStockNotifyForm
                productId={product._id || product.id}
                variantId={activeVariant?._id || activeVariant?.id}
                primaryColor={primaryColor}
                radius={radius}
              />
            )}
          </div>

          {/* Description & Highlights */}
          <div className="space-y-3 border-t border-gray-100 pt-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900">
              Product Details
            </h2>
            {product.description && (
              <p className="text-sm text-gray-600 leading-relaxed">
                {product.description}
              </p>
            )}
            {Array.isArray(product.highlights) && product.highlights.length > 0 && (
              <ul className="space-y-1.5 text-xs text-gray-700 pt-1">
                {product.highlights.map((h, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-green-600 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Delivery & Guarantees */}
          <div
            className="grid gap-3 sm:grid-cols-3 border border-gray-200 bg-gray-50/70 p-4 text-xs"
            style={{ borderRadius: `${radius / 16}rem` }}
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

      {/* Customer Reviews */}
      {reviews.length > 0 && (
        <div className="border-t border-gray-200 pt-10 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              Customer Reviews ({reviews.length})
            </h2>
            <span className="text-sm font-semibold text-gray-700">
              ★ {avgRating} / 5
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="border border-gray-200 bg-white p-5 space-y-2.5"
                style={{ borderRadius: `${radius / 16}rem` }}
              >
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-gray-700">{rev.comment}</p>
                <p className="text-xs font-semibold text-gray-900">
                  {rev.userName}{" "}
                  <span className="font-normal text-gray-400">
                    • {rev.createdAt}
                  </span>
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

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
