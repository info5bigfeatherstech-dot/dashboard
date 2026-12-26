"use client";

import Link from "next/link";
import { ArrowRight, Heart, Package, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "@/lib/toast";
import { useStorefrontProducts } from "@/hooks/useProducts";
import { useAddToCart } from "@/hooks/useCart";
import { useCustomerWishlist, useToggleWishlist } from "@/hooks/useWishlist";
import { useShopStore } from "@/store/useShopStore";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";

export default function WishlistPage() {
  const wishlist = useShopStore((s) => s.wishlist);
  const wishlistItems = useShopStore((s) => s.wishlistItems);
  const { data: customerWishlistRes, isLoading: loadingServerWishlist } =
    useCustomerWishlist();
  const { data: productsRes, isLoading: loadingProducts } =
    useStorefrontProducts({ limit: 100 });
  const addToCartMutation = useAddToCart();
  const toggleWishlistMutation = useToggleWishlist();

  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor =
    !theme?.primaryColor || theme.primaryColor === "#2563EB"
      ? "#0B245B"
      : theme.primaryColor;
  const radius = theme?.radius ?? 8;

  const allProducts = Array.isArray(productsRes?.products)
    ? productsRes.products
    : Array.isArray(productsRes?.data)
    ? productsRes.data
    : [];

  const serverProducts = Array.isArray(customerWishlistRes?.products)
    ? customerWishlistRes.products
    : [];

  const savedProducts =
    !customerWishlistRes?.isLocal && serverProducts.length > 0
      ? serverProducts
      : wishlistItems.length > 0
      ? wishlistItems
      : allProducts.filter(
          (p) => wishlist.includes(p.slug) || wishlist.includes(p.id)
        );

  const isLoading = loadingServerWishlist || (wishlist.length > 0 && loadingProducts);

  const handleMoveToCart = (product) => {
    const firstVariant =
      Array.isArray(product.variants) && product.variants.length > 0
        ? product.variants[0]
        : null;
    addToCartMutation.mutate({
      productId: product._id || product.id,
      productSlug: product.slug || product.id,
      variantId: firstVariant?._id || firstVariant?.id,
      quantity: 1,
      product,
    });
    toggleWishlistMutation.mutate({
      productSlug: product.slug || product.id,
      variantId: firstVariant?._id || firstVariant?.id,
      currentlyWishlisted: true,
    });
    toast.success(`${product.name} moved to cart`);
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-lg border border-gray-200 bg-gray-100"
            />
          ))}
        </div>
      </div>
    );
  }

  if (savedProducts.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400">
          <Heart className="h-8 w-8" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold text-gray-900">
            Your wishlist is empty
          </h1>
          <p className="text-sm text-gray-500">
            Tap the heart icon on any product to save it here for later.
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
          style={{ backgroundColor: primaryColor, borderRadius: `${radius / 16}rem` }}
        >
          Explore Products
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            My Wishlist ({savedProducts.length})
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Items you&apos;ve saved for later — move them to your cart anytime.
          </p>
        </div>
        <Link
          href="/shop"
          className="text-xs font-semibold hover:underline"
          style={{ color: primaryColor }}
        >
          ← Continue Shopping
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {savedProducts.map((product) => {
          const isOutOfStock =
            product.status === "OUT-OF-STOCK" || product.stock === 0;
          const productSlug = product.slug || product.id;

          return (
            <div
              key={product.id}
              className="group flex flex-col border border-gray-200 bg-white overflow-hidden transition-shadow hover:shadow-md"
              style={{ borderRadius: `${radius / 16}rem` }}
            >
              <Link
                href={`/product/${productSlug}`}
                className="aspect-square bg-gray-100 flex items-center justify-center overflow-hidden"
              >
                {product.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <Package className="h-9 w-9 text-gray-400" />
                )}
              </Link>

              <div className="flex flex-1 flex-col p-4 space-y-2">
                <span className="text-[0.6875rem] font-semibold uppercase tracking-wider text-gray-400">
                  {product.category}
                </span>
                <Link
                  href={`/product/${productSlug}`}
                  className="text-sm font-semibold text-gray-900 hover:underline line-clamp-1"
                >
                  {product.name}
                </Link>
                <span className="text-base font-bold text-gray-900">
                  ₹{Number(product.price).toLocaleString("en-IN")}
                </span>

                <div className="mt-auto pt-3 flex items-center gap-2 border-t border-gray-100">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => handleMoveToCart(product)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-white disabled:bg-gray-300 cursor-pointer hover:opacity-90"
                    style={{
                      backgroundColor: isOutOfStock ? undefined : primaryColor,
                      borderRadius: `${Math.min(radius, 8) / 16}rem`,
                    }}
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {isOutOfStock ? "Out of Stock" : "Move to Cart"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleWishlistMutation.mutate({
                        productSlug,
                        currentlyWishlisted: true,
                      });
                      toast.success("Removed from wishlist");
                    }}
                    className="flex h-9 w-9 items-center justify-center border border-gray-200 text-gray-500 hover:text-red-500 hover:bg-red-50 cursor-pointer"
                    style={{ borderRadius: `${Math.min(radius, 8) / 16}rem` }}
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
