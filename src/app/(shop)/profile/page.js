"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Heart,
  MapPin,
  Package,
  PackageCheck,
  Save,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { useShopStore } from "@/store/useShopStore";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ProfilePage() {
  const profile = useShopStore((s) => s.profile);
  const orders = useShopStore((s) => s.orders);
  const wishlist = useShopStore((s) => s.wishlist);
  const updateProfile = useShopStore((s) => s.updateProfile);

  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor = theme?.primaryColor || "#2563EB";
  const radius = theme?.radius ?? 8;

  const [form, setForm] = useState(profile);

  const totalSpent = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const initials = (profile?.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile(form);
    toast.success("Profile details saved");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Customer Banner */}
      <div
        className="border border-gray-200 bg-white p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-6"
        style={{ borderRadius: `${Math.max(radius, 12)}px` }}
      >
        <div className="flex items-center gap-4">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-bold text-white shadow-sm"
            style={{ backgroundColor: primaryColor }}
          >
            {initials}
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              {profile?.name || "Customer"}
            </h1>
            <p className="text-sm text-gray-500">{profile?.email}</p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-gray-400">
              <MapPin className="h-3.5 w-3.5" />
              {profile?.city}, {profile?.state}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 sm:gap-6 border-t sm:border-t-0 pt-4 sm:pt-0 border-gray-100">
          <div className="text-center sm:text-right">
            <p className="text-xs text-gray-500">Orders</p>
            <p className="text-lg font-bold text-gray-900">{orders.length}</p>
          </div>
          <div className="text-center sm:text-right">
            <p className="text-xs text-gray-500">Wishlist</p>
            <p className="text-lg font-bold text-gray-900">{wishlist.length}</p>
          </div>
          <div className="text-center sm:text-right">
            <p className="text-xs text-gray-500">Total Spent</p>
            <p className="text-lg font-bold text-gray-900">
              ₹{totalSpent.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[400px_1fr] items-start">
        {/* Account & Address Form */}
        <form
          onSubmit={handleSave}
          className="border border-gray-200 bg-white p-6 space-y-4 shadow-2xs"
          style={{ borderRadius: `${radius}px` }}
        >
          <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
            Saved Shipping Details
          </h2>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs font-medium">Full Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium">Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium">Phone</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium">Address</Label>
              <Input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-medium">City</Label>
                <Input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium">Pincode</Label>
                <Input
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: primaryColor, borderRadius: `${radius}px` }}
          >
            <Save className="h-4 w-4" />
            Save Profile
          </button>
        </form>

        {/* Order History */}
        <div
          className="border border-gray-200 bg-white p-6 space-y-5 shadow-2xs"
          style={{ borderRadius: `${radius}px` }}
        >
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h2 className="text-base font-bold text-gray-900">
              Order History ({orders.length})
            </h2>
            <Link
              href="/wishlist"
              className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
              style={{ color: primaryColor }}
            >
              <Heart className="h-3.5 w-3.5" />
              Wishlist ({wishlist.length})
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="py-14 text-center space-y-3">
              <PackageCheck className="h-10 w-10 mx-auto text-gray-300" />
              <p className="text-sm font-medium text-gray-900">No orders yet</p>
              <p className="text-xs text-gray-500">
                When you place an order, it will appear here with full tracking details.
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: primaryColor, borderRadius: `${radius}px` }}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="border border-gray-200 p-4 space-y-3"
                  style={{ borderRadius: `${Math.min(radius, 8)}px` }}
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
                    <span className="rounded-full bg-green-50 px-3 py-0.5 text-[11px] font-semibold text-green-700">
                      {order.status}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 text-xs">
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
                    <span>Paid via {order.paymentMethod}</span>
                    <span>₹{order.total.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
