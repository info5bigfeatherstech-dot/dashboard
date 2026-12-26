"use client";

import Link from "next/link";
import {
  Check,
  Heart,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { useShopStore } from "@/store/useShopStore";
import {
  useAddToCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from "@/hooks/useCart";
import { useToggleWishlist } from "@/hooks/useWishlist";
import { cn } from "@/lib/utils";

export default function ProductCard({ product, primaryColor = "#0B245B", radius = 8 }) {
  const effectivePrimary =
    !primaryColor || primaryColor === "#2563EB" ? "#0B245B" : primaryColor;
  const addToCartMutation = useAddToCart();
  const updateCartItemMutation = useUpdateCartItem();
  const removeCartItemMutation = useRemoveCartItem();
  const toggleWishlistMutation = useToggleWishlist();
  const wishlist = useShopStore((s) => s.wishlist);
  const cart = useShopStore((s) => s.cart);
  const openCart = useShopStore((s) => s.openCart);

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
  const isOutOfStock = product.status === "OUT-OF-STOCK" || product.stock === 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    const firstVariant =
      Array.isArray(product.variants) && product.variants.length > 0
        ? product.variants[0]
        : null;
    addToCartMutation.mutate(
      {
        productId: product._id || product.id,
        productSlug: product.slug || product.id,
        variantId: firstVariant?._id || firstVariant?.id,
        quantity: 1,
        product,
      },
      {
        onSuccess: () => {
          toast.success(`${product.name} added to cart`);
        },
      }
    );
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const firstVariant =
      Array.isArray(product.variants) && product.variants.length > 0
        ? product.variants[0]
        : null;
    toggleWishlistMutation.mutate({
      productSlug,
      variantId: firstVariant?._id || firstVariant?.id,
      currentlyWishlisted: isWishlisted,
      product,
    });
    toast.success(
      isWishlisted ? "Removed from wishlist" : "Saved to wishlist"
    );
  };

  return (
    <div
      className={cn(
        "group flex flex-col border bg-white overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg",
        isInCart
          ? "border-[#FF6B00] ring-2 ring-[#FF6B00]/20 shadow-md"
          : "border-gray-200/90"
      )}
      style={{ borderRadius: `${radius / 16}rem` }}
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
            <span className="text-[0.6875rem] font-medium">{product.category}</span>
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
          <span className="absolute left-2.5 top-2.5 rounded-full bg-gray-900/85 px-2.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wide text-white">
            Sold Out
          </span>
        ) : isInCart ? (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#FF6B00] px-2.5 py-0.5 text-[0.625rem] font-semibold text-white shadow-xs">
            <Check className="h-3 w-3" />
            In Cart ({cartItem.quantity})
          </span>
        ) : (
          product.stock <= 15 && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-amber-500/95 px-2.5 py-0.5 text-[0.625rem] font-semibold text-white">
              Low Stock
            </span>
          )
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[0.625rem] sm:text-[0.6875rem] font-semibold uppercase tracking-wider text-gray-400 truncate">
            {product.category}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[0.6875rem] font-medium text-amber-500 shrink-0">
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

        <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100">
          <span className="text-sm sm:text-base font-bold text-gray-900">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </span>

          {isInCart && !isOutOfStock ? (
            <div
              className="inline-flex items-center overflow-hidden text-white shadow-xs"
              style={{
                backgroundColor: "#FF6B00",
                borderRadius: `${Math.min(radius, 8) / 16}rem`,
              }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const firstVariant =
                    Array.isArray(product.variants) &&
                    product.variants.length > 0
                      ? product.variants[0]
                      : null;
                  const pid = cartItem.productId || productId;
                  const vid =
                    cartItem.variantId ||
                    firstVariant?._id ||
                    firstVariant?.id;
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
                className="flex h-7 w-7 items-center justify-center hover:bg-black/15 transition-colors cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  openCart();
                }}
                className="px-2 text-xs font-bold tabular-nums cursor-pointer"
                title="View in cart"
              >
                {cartItem.quantity}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const firstVariant =
                    Array.isArray(product.variants) &&
                    product.variants.length > 0
                      ? product.variants[0]
                      : null;
                  updateCartItemMutation.mutate({
                    productId: cartItem.productId || productId,
                    variantId:
                      cartItem.variantId ||
                      firstVariant?._id ||
                      firstVariant?.id,
                    quantity: cartItem.quantity + 1,
                  });
                }}
                className="flex h-7 w-7 items-center justify-center hover:bg-black/15 transition-colors cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          ) : (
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
                borderRadius: `${Math.min(radius, 8) / 16}rem`,
              }}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              {isOutOfStock ? "Sold Out" : "Add to Cart"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
