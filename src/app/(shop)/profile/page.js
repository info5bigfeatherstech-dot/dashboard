"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Heart,
  LogOut,
  MapPin,
  Minus,
  Package,
  PackageCheck,
  Plus,
  Save,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  User,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { useShopStore } from "@/store/useShopStore";
import { useCustomerAuthStore } from "@/store/useCustomerAuthStore";
import {
  useCustomerLogout,
  useCustomerProfile,
  useUpdateCustomerProfile,
} from "@/hooks/useCustomerAuth";
import {
  useAddToCart,
  useCartQuery,
  useRemoveCartItem,
  useUpdateCartItem,
} from "@/hooks/useCart";
import { useCustomerOrders } from "@/hooks/useCheckout";
import { useCustomerWishlist, useToggleWishlist } from "@/hooks/useWishlist";
import { useStorefrontProducts } from "@/hooks/useProducts";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import AddressBook from "@/components/shop/AddressBook";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const ACCOUNT_TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "addresses", label: "Addresses", icon: MapPin },
  { id: "orders", label: "Order History", icon: PackageCheck },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "cart", label: "Cart", icon: ShoppingCart },
];

function ProfileDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "profile";

  const [activeTab, setActiveTab] = useState(
    ACCOUNT_TABS.some((t) => t.id === initialTab) ? initialTab : "profile"
  );

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam && ACCOUNT_TABS.some((t) => t.id === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const profile = useShopStore((s) => s.profile);
  const storeOrders = useShopStore((s) => s.orders);
  const cart = useShopStore((s) => s.cart);
  const wishlist = useShopStore((s) => s.wishlist);
  const wishlistItems = useShopStore((s) => s.wishlistItems);
  const updateProfile = useShopStore((s) => s.updateProfile);
  useCartQuery();
  const updateCartItem = useUpdateCartItem();
  const removeCartItem = useRemoveCartItem();
  const cartCount = cart.reduce((sum, i) => sum + Number(i.quantity || 1), 0);
  const cartSubtotal = cart.reduce(
    (sum, i) => sum + Number(i.price || 0) * Number(i.quantity || 1),
    0
  );

  const customerUser = useCustomerAuthStore((s) => s.user);
  const isCustomerLoggedIn = useCustomerAuthStore((s) => s.isAuthenticated);
  const authHydrated = useCustomerAuthStore((s) => s._hasHydrated);
  const updateCustomerProfile = useUpdateCustomerProfile();
  const customerLogout = useCustomerLogout();
  const { data: profileRes } = useCustomerProfile(
    Boolean(authHydrated && isCustomerLoggedIn)
  );
  const { data: ordersRes } = useCustomerOrders(
    Boolean(authHydrated && isCustomerLoggedIn)
  );

  const apiOrdersRaw = ordersRes?.orders;
  const orders = Array.isArray(apiOrdersRaw)
    ? apiOrdersRaw.map((o) => {
        const items = Array.isArray(o?.items)
          ? o.items.map((it, idx) => {
              const prod =
                (it?.product && typeof it.product === "object"
                  ? it.product
                  : null) ||
                (it?.productId && typeof it.productId === "object"
                  ? it.productId
                  : null);
              const qty = Number(it?.quantity || 1);
              const unitPrice = Number(
                it?.priceSnapshot?.unitPrice ??
                  it?.priceSnapshot?.finalUnitPrice ??
                  it?.unitPrice ??
                  it?.price?.current ??
                  it?.price?.sale ??
                  it?.price?.base ??
                  (typeof it?.price === "number" ? it.price : undefined) ??
                  it?.effectivePrice ??
                  (it?.lineTotal ? Number(it.lineTotal) / qty : undefined) ??
                  0
              );
              const prodFirstImg = Array.isArray(prod?.images)
                ? prod.images[0]
                : null;
              const prodImgUrl =
                typeof prodFirstImg === "string"
                  ? prodFirstImg
                  : prodFirstImg?.url || prodFirstImg?.secure_url || "";
              return {
                id: it?._id || it?.id || idx,
                name:
                  it?.productName ||
                  it?.name ||
                  it?.title ||
                  prod?.name ||
                  prod?.title ||
                  "Product",
                image:
                  it?.thumbnailUrl ||
                  it?.image ||
                  it?.imageUrl ||
                  it?.thumbnail ||
                  it?.productImage ||
                  it?.variantImage ||
                  prodImgUrl ||
                  it?.variant?.images?.[0]?.url ||
                  prod?.variants?.[0]?.images?.[0]?.url ||
                  prod?.seo?.og_image ||
                  "",
                price: Number.isFinite(unitPrice) ? unitPrice : 0,
                quantity: qty,
              };
            })
          : [];
        const rawTotal = Number(
          o?.grandTotal ??
            o?.totalAmount ??
            o?.amountPayable ??
            o?.pricing?.grandTotal ??
            o?.pricing?.totalAmount ??
            o?.total ??
            0
        );
        const rawMethod = o?.paymentInfo?.method || o?.paymentMethod || "Online";
        return {
          id: o?.orderId || o?._id || o?.id,
          date: o?.createdAt
            ? new Date(o.createdAt).toISOString().slice(0, 10)
            : "",
          status: o?.orderStatus || o?.status || o?.paymentStatus || "CONFIRMED",
          paymentMethod:
            String(rawMethod).toLowerCase() === "online"
              ? "Razorpay (Online)"
              : rawMethod,
          total: Number.isFinite(rawTotal) ? rawTotal : 0,
          items,
        };
      })
    : storeOrders;

  useEffect(() => {
    if (authHydrated && !isCustomerLoggedIn) {
      router.replace("/login?redirect=/profile");
    }
  }, [authHydrated, isCustomerLoggedIn, router]);

  const addToCartMutation = useAddToCart();
  const toggleWishlistMutation = useToggleWishlist();
  const { data: customerWishlistRes } = useCustomerWishlist();
  const { data: productsRes } = useStorefrontProducts({ limit: 100 });

  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor =
    !theme?.primaryColor || theme.primaryColor === "#2563EB"
      ? "#0B245B"
      : theme.primaryColor;
  const radius = theme?.radius ?? 8;

  const activeUser = profileRes?.user || customerUser;
  const [form, setForm] = useState({
    name: activeUser?.name || "",
    email: activeUser?.email || "",
    phone: activeUser?.phone || "",
  });

  useEffect(() => {
    if (!activeUser) return;
    setForm({
      name: activeUser.name || activeUser.fullName || "",
      email: activeUser.email || "",
      phone: activeUser.phone || "",
    });
  }, [activeUser]);

  const allProducts = Array.isArray(productsRes?.products)
    ? productsRes.products
    : Array.isArray(productsRes?.data)
    ? productsRes.data
    : [];
  const serverWishlistProducts = Array.isArray(customerWishlistRes?.products)
    ? customerWishlistRes.products
    : [];
  const savedWishlistProducts =
    !customerWishlistRes?.isLocal && serverWishlistProducts.length > 0
      ? serverWishlistProducts
      : wishlistItems.length > 0
      ? wishlistItems
      : allProducts.filter(
          (p) => wishlist.includes(p.slug) || wishlist.includes(p.id)
        );

  const displayName = customerUser?.name || form.name || "Customer";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile(form);
    if (isCustomerLoggedIn) {
      updateCustomerProfile.mutate(
        { name: form.name },
        {
          onSuccess: () => toast.success("Profile updated"),
          onError: (err) => toast.error(err?.message || "Update failed"),
        }
      );
    } else {
      toast.success("Profile details saved");
    }
  };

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
      product,
    });
    toast.success(`${product.name} moved to cart`);
  };

  const handleLogout = () => {
    customerLogout.mutate(undefined, {
      onSuccess: () => {
        toast.success("Logged out");
        router.push("/login?redirect=/profile");
      },
      onError: () => {
        toast.success("Logged out");
        router.push("/login?redirect=/profile");
      },
    });
  };

  if (!authHydrated || !isCustomerLoggedIn) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center text-sm text-gray-500">
        Redirecting to sign in...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Customer Header Banner */}
      <div
        className="border border-gray-200 bg-white p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-6"
        style={{ borderRadius: `${Math.max(radius, 12) / 16}rem` }}
      >
        <div className="flex items-center gap-4">
          <div
            className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-full text-lg sm:text-xl font-bold text-white shadow-sm"
            style={{ backgroundColor: primaryColor }}
          >
            {initials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                {displayName}
              </h1>
              {isCustomerLoggedIn && (
                <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-[0.6875rem] font-semibold text-green-700">
                  Signed In
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">
              {customerUser?.email || form.email}
            </p>
          </div>
        </div>

        {isCustomerLoggedIn && (
          <button
            type="button"
            onClick={handleLogout}
            disabled={customerLogout.isPending}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 hover:border-red-200 cursor-pointer self-start sm:self-center"
          >
            <LogOut className="h-3.5 w-3.5" />
            {customerLogout.isPending ? "Logging out..." : "Logout"}
          </button>
        )}
      </div>

      {/* Dashboard Shell: Left Navigation + Active Tab Content */}
      <div className="grid gap-6 lg:grid-cols-[15rem_1fr] items-start">
        <aside
          className="border border-gray-200 bg-white p-2.5 shadow-2xs flex lg:flex-col gap-1 overflow-x-auto"
          style={{ borderRadius: `${radius / 16}rem` }}
        >
          {ACCOUNT_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const count =
              tab.id === "orders"
                ? orders.length
                : tab.id === "wishlist"
                ? savedWishlistProducts.length
                : tab.id === "cart"
                ? cartCount
                : null;
            const handleLogout = () => {
    customerLogout.mutate(undefined, {
      onSuccess: () => {
        toast.success("Logged out");
        router.push("/login?redirect=/profile");
      },
      onError: () => {
        toast.success("Logged out");
        router.push("/login?redirect=/profile");
      },
    });
  };

  if (!authHydrated || !isCustomerLoggedIn) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center text-sm text-gray-500">
        Redirecting to sign in...
      </div>
    );
  }

  return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center justify-between gap-2.5 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer",
                  active
                    ? "text-white shadow-2xs"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
                style={active ? { backgroundColor: primaryColor } : undefined}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {tab.label}
                </span>
                {count !== null && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[0.6875rem]",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-gray-100 text-gray-600"
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
          {isCustomerLoggedIn && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={customerLogout.isPending}
              className="flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-red-600 hover:bg-red-50 whitespace-nowrap transition-colors cursor-pointer lg:mt-2 lg:border-t lg:border-gray-100 lg:pt-3"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {customerLogout.isPending ? "Logging out..." : "Logout"}
            </button>
          )}
        </aside>

        {/* Tab 1: Profile */}
        {activeTab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="border border-gray-200 bg-white p-6 space-y-5 shadow-2xs"
            style={{ borderRadius: `${radius / 16}rem` }}
          >
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-gray-900">
                Personal Information
              </h2>
              <p className="text-xs text-gray-500">
                Manage your name, email, and contact phone number.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 max-w-2xl">
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs font-medium">Full Name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Email</Label>
                <Input
                  type="email"
                  value={form.email}
                  readOnly
                  disabled
                  className="bg-gray-50 text-gray-500 cursor-not-allowed"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Phone</Label>
                <Input
                  value={form.phone}
                  readOnly
                  disabled
                  className="bg-gray-50 text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={updateCustomerProfile.isPending}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-6 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
              style={{
                backgroundColor: primaryColor,
                borderRadius: `${radius / 16}rem`,
              }}
            >
              <Save className="h-4 w-4" />
              {updateCustomerProfile.isPending ? "Saving..." : "Save Profile"}
            </button>
          </form>
        )}

        {/* Tab 2: Addresses */}
        {activeTab === "addresses" && (
          <div
            className="border border-gray-200 bg-white p-6 shadow-2xs"
            style={{ borderRadius: `${radius / 16}rem` }}
          >
            <AddressBook primaryColor={primaryColor} radius={radius} />
          </div>
        )}

        {/* Tab 3: Order History */}
        {activeTab === "orders" && (
          <div
            className="border border-gray-200 bg-white p-6 space-y-5 shadow-2xs"
            style={{ borderRadius: `${radius / 16}rem` }}
          >
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-gray-900">
                Order History ({orders.length})
              </h2>
              <p className="text-xs text-gray-500">
                Track your past orders and payment status.
              </p>
            </div>

            {orders.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <PackageCheck className="h-10 w-10 mx-auto text-gray-300" />
                <p className="text-sm font-medium text-gray-900">
                  No orders yet
                </p>
                <p className="text-xs text-gray-500">
                  When you place an order, it will appear here with full tracking
                  details.
                </p>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white"
                  style={{
                    backgroundColor: primaryColor,
                    borderRadius: `${radius / 16}rem`,
                  }}
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/orders/${encodeURIComponent(order.id)}`}
                    className="block border border-gray-200 p-4 space-y-3 hover:border-gray-300 hover:bg-gray-50/40 transition-colors"
                    style={{ borderRadius: `${Math.min(radius, 8) / 16}rem` }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
                      <div>
                        <span className="font-mono text-sm font-bold text-gray-900">
                          {order.id}
                        </span>
                        <span className="ml-2.5 text-xs text-gray-500">
                          Placed on {order.date}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "rounded-full px-3 py-0.5 text-[0.6875rem] font-semibold uppercase",
                            String(order.status || "")
                              .toLowerCase()
                              .includes("cancel") ||
                              String(order.status || "")
                                .toLowerCase()
                                .includes("fail") ||
                              String(order.status || "")
                                .toLowerCase()
                                .includes("return")
                              ? "bg-red-50 text-red-700"
                              : String(order.status || "")
                                  .toLowerCase()
                                  .includes("pend") ||
                                String(order.status || "")
                                  .toLowerCase()
                                  .includes("process")
                              ? "bg-amber-50 text-amber-700"
                              : "bg-green-50 text-green-700"
                          )}
                        >
                          {order.status}
                        </span>
                        <span
                          className="text-[0.6875rem] font-semibold"
                          style={{ color: primaryColor }}
                        >
                          View Details →
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 text-xs"
                        >
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded bg-gray-100 flex items-center justify-center">
                            {item.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package className="h-4 w-4 text-gray-400" />
                            )}
                          </div>
                          <span className="flex-1 font-medium text-gray-800 truncate">
                            {item.quantity} × {item.name}
                          </span>
                          <span className="font-semibold text-gray-900">
                            ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-gray-100 pt-2.5 flex justify-between text-sm font-bold text-gray-900">
                      <span>Total</span>
                      <span>₹{order.total.toLocaleString("en-IN")}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Wishlist */}
        {activeTab === "wishlist" && (
          <div
            className="border border-gray-200 bg-white p-6 space-y-5 shadow-2xs"
            style={{ borderRadius: `${radius / 16}rem` }}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  Saved Wishlist ({savedWishlistProducts.length})
                </h2>
                <p className="text-xs text-gray-500">
                  Move saved items directly to your shopping cart.
                </p>
              </div>
              <Link
                href="/wishlist"
                className="text-xs font-semibold hover:underline"
                style={{ color: primaryColor }}
              >
                Open Full Wishlist →
              </Link>
            </div>

            {savedWishlistProducts.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <Heart className="h-10 w-10 mx-auto text-gray-300" />
                <p className="text-sm font-medium text-gray-900">
                  No saved items yet
                </p>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white"
                  style={{
                    backgroundColor: primaryColor,
                    borderRadius: `${radius / 16}rem`,
                  }}
                >
                  Browse Products
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {savedWishlistProducts.map((product) => {
                  const productSlug = product.slug || product.id;
                  const isOutOfStock =
                    product.status === "OUT-OF-STOCK" || product.stock === 0;
                  const handleLogout = () => {
    customerLogout.mutate(undefined, {
      onSuccess: () => {
        toast.success("Logged out");
        router.push("/login?redirect=/profile");
      },
      onError: () => {
        toast.success("Logged out");
        router.push("/login?redirect=/profile");
      },
    });
  };

  if (!authHydrated || !isCustomerLoggedIn) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center text-sm text-gray-500">
        Redirecting to sign in...
      </div>
    );
  }

  return (
                    <div
                      key={product.id}
                      className="flex flex-col border border-gray-200 bg-white overflow-hidden"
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
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="h-8 w-8 text-gray-400" />
                        )}
                      </Link>
                      <div className="flex flex-1 flex-col p-3.5 space-y-2">
                        <Link
                          href={`/product/${productSlug}`}
                          className="text-sm font-semibold text-gray-900 hover:underline line-clamp-1"
                        >
                          {product.name}
                        </Link>
                        <span className="text-sm font-bold text-gray-900">
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </span>
                        <div className="mt-auto pt-2 flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isOutOfStock}
                            onClick={() => handleMoveToCart(product)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-white disabled:bg-gray-300 cursor-pointer"
                            style={{
                              backgroundColor: isOutOfStock
                                ? undefined
                                : primaryColor,
                              borderRadius: `${Math.min(radius, 8) / 16}rem`,
                            }}
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            {isOutOfStock ? "Sold Out" : "Move to Cart"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              toggleWishlistMutation.mutate({
                                productSlug,
                                currentlyWishlisted: true,
                                product,
                              });
                              toast.success("Removed from wishlist");
                            }}
                            className="flex h-8 w-8 items-center justify-center border border-gray-200 text-gray-500 hover:text-red-500 cursor-pointer"
                            style={{ borderRadius: `${Math.min(radius, 8) / 16}rem` }}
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
            )}
          </div>
        )}

        {/* Tab 5: Cart */}
        {activeTab === "cart" && (
          <div
            className="border border-gray-200 bg-white p-6 space-y-5 shadow-2xs"
            style={{ borderRadius: `${radius / 16}rem` }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  Shopping Cart ({cartCount})
                </h2>
                <p className="text-xs text-gray-500">
                  Review your cart items or proceed directly to checkout.
                </p>
              </div>
              {cart.length > 0 && (
                <Link
                  href="/checkout"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white"
                  style={{
                    backgroundColor: "#FF6B00",
                    borderRadius: `${Math.min(radius, 8) / 16}rem`,
                  }}
                >
                  Proceed to Checkout
                </Link>
              )}
            </div>

            {cart.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <ShoppingCart className="h-10 w-10 mx-auto text-gray-300" />
                <p className="text-sm font-medium text-gray-900">
                  Your cart is empty
                </p>
                <p className="text-xs text-gray-500">
                  Browse products and add items to your cart.
                </p>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white"
                  style={{
                    backgroundColor: primaryColor,
                    borderRadius: `${radius / 16}rem`,
                  }}
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Browse Products
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="divide-y divide-gray-100">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center gap-4 py-3.5"
                    >
                      <Link
                        href={`/product/${item.productSlug || item.id}`}
                        className="h-16 w-16 shrink-0 overflow-hidden rounded-md border border-gray-100 bg-gray-50 flex items-center justify-center"
                      >
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="h-6 w-6 text-gray-300" />
                        )}
                      </Link>

                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/product/${item.productSlug || item.id}`}
                          className="text-sm font-semibold text-gray-900 hover:underline line-clamp-1"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-gray-500 mt-0.5">
                          ₹{Number(item.price || 0).toLocaleString("en-IN")} each
                        </p>
                      </div>

                      <div className="inline-flex items-center rounded-md border border-gray-200">
                        <button
                          type="button"
                          onClick={() => {
                            if (item.quantity <= 1) {
                              removeCartItem.mutate({
                                productId: item.productId || item.id,
                                variantId: item.variantId,
                              });
                            } else {
                              updateCartItem.mutate({
                                productId: item.productId || item.id,
                                variantId: item.variantId,
                                quantity: item.quantity - 1,
                              });
                            }
                          }}
                          className="flex h-7 w-7 items-center justify-center text-gray-600 hover:bg-gray-50 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartItem.mutate({
                              productId: item.productId || item.id,
                              variantId: item.variantId,
                              quantity: item.quantity + 1,
                            })
                          }
                          className="flex h-7 w-7 items-center justify-center text-gray-600 hover:bg-gray-50 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="w-20 text-right text-sm font-bold text-gray-900">
                        ₹
                        {(
                          Number(item.price || 0) * Number(item.quantity || 1)
                        ).toLocaleString("en-IN")}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          removeCartItem.mutate({
                            productId: item.productId || item.id,
                            variantId: item.variantId,
                          })
                        }
                        className="p-1.5 text-gray-400 hover:text-red-500 cursor-pointer"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-4 flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-600">
                    Subtotal ({cartCount} {cartCount === 1 ? "item" : "items"})
                  </span>
                  <span className="text-lg font-bold text-gray-900">
                    ₹{cartSubtotal.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-gray-500">
          Loading account dashboard...
        </div>
      }
    >
      <ProfileDashboardContent />
    </Suspense>
  );
}
