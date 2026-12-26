"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, CreditCard, ShieldCheck, Smartphone, XCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * RazorpayCheckout
 * Mirrors the Razorpay state machine from D:\owb-fe-new\offer:
 * - Loads https://checkout.razorpay.com/v1/checkout.js for live/test keys
 * - Provides an interactive Demo Gateway modal when running with mock/demo key
 */
export default function RazorpayCheckout({
  open,
  razorpayOrder,
  razorpayKey,
  orderId,
  totalAmount,
  userEmail,
  userName,
  userPhone,
  onSuccess,
  onFailure,
  onCancel,
}) {
  const initializedRef = useRef(false);
  const failedMessageRef = useRef(null);
  const [demoMode, setDemoMode] = useState(false);
  const [demoMethod, setDemoMethod] = useState("UPI");

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (typeof window !== "undefined" && window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  useEffect(() => {
    if (!open) {
      initializedRef.current = false;
      failedMessageRef.current = null;
      setDemoMode(false);
      return;
    }

    if (initializedRef.current || !razorpayOrder?.id || !razorpayKey) return;
    initializedRef.current = true;

    if (razorpayKey === "rzp_test_digiventurex_demo") {
      setDemoMode(true);
      return;
    }

    let cancelled = false;
    (async () => {
      const loaded = await loadRazorpayScript();
      if (cancelled) return;
      if (!loaded || !window.Razorpay) {
        onFailure?.("Failed to load Razorpay gateway. Please try again.");
        return;
      }

      const rzp = new window.Razorpay({
        key: razorpayKey,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency || "INR",
        name: "DigiVentureX",
        description: `Order #${orderId}`,
        image: "/digiventurex-logo.jpg",
        order_id: razorpayOrder.id,
        prefill: {
          name: userName || "Customer",
          email: userEmail || "",
          contact: userPhone || "",
        },
        theme: { color: "#0B245B" },
        handler: (response) => {
          onSuccess?.(response);
        },
        modal: {
          ondismiss: () => {
            if (failedMessageRef.current) {
              const msg = failedMessageRef.current;
              failedMessageRef.current = null;
              onFailure?.(msg);
            } else {
              onCancel?.();
            }
          },
        },
      });

      rzp.on("payment.failed", (res) => {
        // Razorpay keeps its retry modal open on payment.failed; defer onFailure until modal dismisses
        failedMessageRef.current =
          res?.error?.description || "Payment failed. Please try again.";
      });

      rzp.open();
    })();

    return () => {
      cancelled = true;
    };
  }, [
    open,
    razorpayOrder,
    razorpayKey,
    orderId,
    userName,
    userEmail,
    userPhone,
    onSuccess,
    onFailure,
    onCancel,
  ]);

  if (!demoMode) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel?.();
      }}
    >
      <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-white">
        <DialogHeader className="bg-[#0B245B] px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[0.6875rem] uppercase tracking-wider text-white/75">
                Razorpay Secure Checkout (Demo)
              </p>
              <DialogTitle className="text-lg font-bold text-white mt-0.5">
                DigiVentureX
              </DialogTitle>
            </div>
            <div className="text-right">
              <p className="text-xs text-white/75">Order #{orderId}</p>
              <p className="text-xl font-bold text-white">
                ₹{Number(totalAmount || 0).toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Select Payment Method
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: "UPI", label: "UPI / QR", icon: Smartphone },
                { id: "CARD", label: "Card / NetBanking", icon: CreditCard },
              ].map((m) => {
                const Icon = m.icon;
                const active = demoMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setDemoMethod(m.id)}
                    className={`flex items-center gap-2 rounded-lg border p-3 text-xs font-semibold cursor-pointer ${
                      active
                        ? "border-[#0B245B] bg-blue-50/50 text-[#0B245B]"
                        : "border-gray-200 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() =>
                onSuccess?.({
                  razorpay_order_id: razorpayOrder.id,
                  razorpay_payment_id: `pay_demo_${Date.now()}`,
                  razorpay_signature: "mock_verified_signature",
                })
              }
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#FF6B00] py-3 px-4 text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Pay ₹{Number(totalAmount || 0).toLocaleString("en-IN")} Now
            </button>

            <button
              type="button"
              onClick={() => onFailure?.("Simulated payment failure from Razorpay.")}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 py-2.5 px-4 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
            >
              <XCircle className="h-3.5 w-3.5" />
              Simulate Payment Failure
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[0.6875rem] text-gray-400">
            <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
            <span>Secured by Razorpay • {userEmail || "customer@digiventurex.in"}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
