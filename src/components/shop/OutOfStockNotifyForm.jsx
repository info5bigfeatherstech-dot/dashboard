"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCircle2, Loader2 } from "lucide-react";
import toast from "@/lib/toast";
import api, { USE_MOCK } from "@/services/api";
import { useCustomerAuthStore } from "@/store/useCustomerAuthStore";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function OutOfStockNotifyForm({
  productId,
  variantId,
  primaryColor = "#0B245B",
  radius = 8,
}) {
  const user = useCustomerAuthStore((s) => s.user);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (user?.email) setEmail(String(user.email));
    if (user?.phone) {
      setPhone(String(user.phone).replace(/\D/g, "").slice(-10));
    }
  }, [user?.email, user?.phone]);

  useEffect(() => {
    setSubmitted(false);
  }, [productId, variantId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      toast.error("Please enter a valid 10-digit mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      if (!USE_MOCK) {
        await api.post("/oos-inquiries", {
          productId: String(productId),
          variantId: variantId ? String(variantId) : undefined,
          email: cleanEmail,
          phone: cleanPhone,
        });
      }
      toast.success(
        "Thanks! We will notify you when this product is back in stock."
      );
      setSubmitted(true);
    } catch (err) {
      toast.error(
        err?.message || "Could not submit restock request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        className="w-full border border-emerald-200 bg-emerald-50/90 p-4"
        style={{ borderRadius: `${radius / 16}rem` }}
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-emerald-900">
              You&apos;re on the waitlist
            </p>
            <p className="text-xs text-emerald-800/80 mt-1 leading-relaxed">
              We&apos;ll notify you at <strong>{email}</strong> as soon as this
              product is back in stock.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full border border-gray-200 bg-gray-50/80 p-4 sm:p-5 space-y-3.5"
      style={{ borderRadius: `${radius / 16}rem` }}
      noValidate
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-[#FF6B00]">
          <Bell className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">
            Want this when it&apos;s back?
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            Enter your email and mobile number. We&apos;ll notify you as soon as
            it&apos;s available again.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="oos-email" className="text-xs">
            Email *
          </Label>
          <Input
            id="oos-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="bg-white h-9"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="oos-phone" className="text-xs">
            Mobile Number *
          </Label>
          <Input
            id="oos-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            placeholder="10-digit mobile"
            className="bg-white h-9"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
        style={{
          backgroundColor: primaryColor,
          borderRadius: `${Math.min(radius, 8) / 16}rem`,
        }}
      >
        {submitting ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            <Bell className="h-3.5 w-3.5" />
            Notify Me When Back in Stock
          </>
        )}
      </button>
    </form>
  );
}
