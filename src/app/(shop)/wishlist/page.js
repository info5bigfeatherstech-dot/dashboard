"use client";

import Link from "next/link";
import { Heart, ShoppingCart, Trash2, Package } from "lucide-react";
import { toast } from "sonner";
import { PRODUCTS_DATA } from "@/mock/products";
import { useShopStore } from "@/store/useShopStore";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";

export default function WishlistPage() {
  const wishlist = useShopStore((s) => s.wishlist);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const addToCart = useShopStore((s) => s.addToCart);

  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor = theme?.primaryColor || "#2563EB";
  const radius = theme?.radius ?? 8;

  const savedProducts = PRODUCTS_DATA.filter((p) => wishlist.includes(p.id));

  const handleMoveToCart = (product) => {
    addToCart(product, 1);
    toggleWishlist(product.id);
    toast.success(`${product.name} moved to cart`);
  };

  if (savedProducts.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
          <Heart className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-bold text-gray-900">Your wishlist is empty</h1>
        <p className="text-sm text-gray-500">
          Tap the heart icon on any product to save it for later.
        </p>
        <Link
          href="/shop"
          className="inline-block px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
          style={{ backgroundColor: primaryColor, borderRadius: `${radius}px` }}
        >
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">
        My Wishlist ({savedProducts.length})
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {savedProducts.map((product) => {
          const isOutOfStock =
            product.status === "OUT-OF-STOCK" || product.stock === 0;
          return (
            <div
              key={product.id}
              className="flex flex-col border border-gray-200 bg-white overflow-hidden"
              style={{ borderRadius: `${radius}px` }}
            >
              <Link
                href={`/product/${product.id}`}
                className="aspect-square bg-gray-100 flex items-center justify-center overflow-hidden"
              >
                {product.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Package className="h-8 w-8 text-gray-400" />
                )}
              </Link>

              <div className="flex flex-1 flex-col p-3.5 space-y-2">
                <Link
                  href={`/product/${product.id}`}
                  className="text-sm font-semibold text-gray-900 hover:underline line-clamp-1"
                >
                  {product.name}
                </Link>
                <span
                  className="text-sm font-bold"
                  style={{ color: primaryColor }}
                >
                  ₹{Number(product.price).toLocaleString("en-IN")}
                </span>

                <div className="mt-auto pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => handleMoveToCart(product)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-white disabled:bg-gray-300 cursor-pointer"
                    style={{
                      backgroundColor: isOutOfStock ? undefined : primaryColor,
                      borderRadius: `${Math.min(radius, 8)}px`,
                    }}
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    {isOutOfStock ? "Out of Stock" : "Move to Cart"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleWishlist(product.id);
                      toast.success("Removed from wishlist");
                    }}
                    className="flex h-8 w-8 items-center justify-center border border-gray-200 text-gray-500 hover:text-red-500"
                    style={{ borderRadius: `${Math.min(radius, 8)}px` }}
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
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
