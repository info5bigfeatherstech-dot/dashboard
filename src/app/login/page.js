"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  Phone,
  User,
  UserPlus,
} from "lucide-react";
import { toast } from "@/lib/toast";
import {
  useCustomerLogin,
  useCustomerRegister,
  useForgotPasswordFindUser,
  useForgotPasswordResetDirect,
  useGoogleCustomerLogin,
} from "@/hooks/useCustomerAuth";
import { useMergeCart } from "@/hooks/useCart";
import { useMergeWishlist } from "@/hooks/useWishlist";
import { useCustomerAuthStore } from "@/store/useCustomerAuthStore";
import { useShopStore } from "@/store/useShopStore";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import BrandLogo from "@/components/shop/BrandLogo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function CustomerLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/";

  const isAuthenticated = useCustomerAuthStore((s) => s.isAuthenticated);
  const hasHydrated = useCustomerAuthStore((s) => s._hasHydrated);

  const guestCart = useShopStore((s) => s.cart);
  const guestWishlist = useShopStore((s) => s.wishlist);

  const customerLogin = useCustomerLogin();
  const customerRegister = useCustomerRegister();
  const googleLogin = useGoogleCustomerLogin();
  const findUserMutation = useForgotPasswordFindUser();
  const resetDirectMutation = useForgotPasswordResetDirect();
  const mergeCart = useMergeCart();
  const mergeWishlist = useMergeWishlist();

  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor =
    !theme?.primaryColor || theme.primaryColor === "#2563EB"
      ? "#0B245B"
      : theme.primaryColor;
  const accentColor = "#FF6B00";
  const radius = theme?.radius ?? 8;

  const [mode, setMode] = useState("login"); // "login" | "register" | "forgot"
  const [forgotStep, setForgotStep] = useState(1); // 1: phone, 2: new password
  const [resetToken, setResetToken] = useState("");
  const [forgotForm, setForgotForm] = useState({
    phone: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
    identifier: "",
    email: "",
    phone: "",
    password: "",
  });

  const googleBtnRef = useRef(null);
  const gsiInitializedRef = useRef(false);
  const googleCallbackRef = useRef(null);

  const handlePostAuthSync = useCallback(async () => {
    if (guestCart.length > 0) {
      await mergeCart
        .mutateAsync({
          items: guestCart.map((i) => ({
            productId: i.productId || i.id,
            productSlug: i.slug || i.id,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        })
        .catch(() => {});
    }
    if (guestWishlist.length > 0) {
      await mergeWishlist
        .mutateAsync({ slugs: guestWishlist })
        .catch(() => {});
    }
    router.replace(redirectTo);
  }, [guestCart, guestWishlist, mergeCart, mergeWishlist, redirectTo, router]);

  useEffect(() => {
    if (hasHydrated && isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [hasHydrated, isAuthenticated, redirectTo, router]);

  useEffect(() => {
    googleCallbackRef.current = async (response) => {
      if (!response?.credential) return;
      googleLogin.mutate(
        { idToken: response.credential },
        {
          onSuccess: async () => {
            toast.success("Signed in with Google!");
            await handlePostAuthSync();
          },
          onError: (err) => {
            toast.error(err?.message || "Google sign-in failed.");
          },
        }
      );
    };
  });

  // Initialize Google Sign-In once (mirrors offer/src/.../Login.jsx)
  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId || !googleBtnRef.current) return;

    const renderBtn = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      if (!gsiInitializedRef.current) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          use_fedcm_for_prompt: true,
          callback: (response) => googleCallbackRef.current?.(response),
        });
        gsiInitializedRef.current = true;
      }
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        width: 340,
        text: mode === "login" ? "signin_with" : "signup_with",
      });
    };

    if (!window.google?.accounts?.id) {
      const existingScript = document.querySelector(
        'script[src="https://accounts.google.com/gsi/client"]'
      );
      if (existingScript) {
        existingScript.addEventListener("load", renderBtn);
        return () => existingScript.removeEventListener("load", renderBtn);
      }
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = renderBtn;
      document.body.appendChild(script);
    } else {
      renderBtn();
    }
  }, [mode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === "login") {
      customerLogin.mutate(
        { identifier: form.identifier, password: form.password },
        {
          onSuccess: async (res) => {
            toast.success(`Welcome back, ${res.user?.name || "Shopper"}!`);
            await handlePostAuthSync();
          },
          onError: (err) => toast.error(err?.message || "Sign in failed."),
        }
      );
    } else {
      customerRegister.mutate(
        {
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
        },
        {
          onSuccess: async (res) => {
            toast.success(`Account created! Welcome, ${res.user?.name}!`);
            await handlePostAuthSync();
          },
          onError: (err) => toast.error(err?.message || "Registration failed."),
        }
      );
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (forgotStep === 1) {
      findUserMutation.mutate(
        { phone: forgotForm.phone },
        {
          onSuccess: (res) => {
            if (res?.resetToken) {
              setResetToken(res.resetToken);
              setForgotStep(2);
              toast.success("Account verified! Enter your new password.");
            } else {
              toast.error("Could not generate reset token.");
            }
          },
          onError: (err) => toast.error(err?.message || "Account not found."),
        }
      );
    } else {
      if (forgotForm.newPassword !== forgotForm.confirmPassword) {
        toast.error("Passwords do not match.");
        return;
      }
      resetDirectMutation.mutate(
        {
          resetToken,
          newPassword: forgotForm.newPassword,
          confirmPassword: forgotForm.confirmPassword,
        },
        {
          onSuccess: () => {
            toast.success("Password reset successfully! Please sign in.");
            setMode("login");
            setForgotStep(1);
            setResetToken("");
            setForgotForm({ phone: "", newPassword: "", confirmPassword: "" });
          },
          onError: (err) => toast.error(err?.message || "Reset failed."),
        }
      );
    }
  };

  const isBusy =
    customerLogin.isPending ||
    customerRegister.isPending ||
    googleLogin.isPending ||
    findUserMutation.isPending ||
    resetDirectMutation.isPending;

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50/70 flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>

        <div
          className="border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-6"
          style={{ borderRadius: `${Math.max(radius, 12) / 16}rem` }}
        >
          <div className="flex flex-col items-center text-center space-y-2">
            <BrandLogo logoUrl={theme?.logoUrl} brandName={theme?.brandName} />
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              {mode === "login"
                ? "Sign in to Your Account"
                : mode === "register"
                ? "Create Your Account"
                : "Reset Your Password"}
            </h1>
            <p className="text-xs text-gray-500">
              {mode === "forgot"
                ? forgotStep === 1
                  ? "Enter your registered 10-digit phone number to verify your account."
                  : "Set a new password for your account."
                : redirectTo === "/checkout"
                ? "Please sign in to proceed to checkout and complete your order."
                : "Access your saved addresses, wishlist, and order history."}
            </p>
          </div>

          {mode === "forgot" ? (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              {forgotStep === 1 ? (
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    Registered 10-Digit Phone *
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      required
                      value={forgotForm.phone}
                      onChange={(e) =>
                        setForgotForm({
                          ...forgotForm,
                          phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                        })
                      }
                      placeholder="9876543210"
                      className="pl-9 h-10"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">New Password *</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="password"
                        required
                        value={forgotForm.newPassword}
                        onChange={(e) =>
                          setForgotForm({
                            ...forgotForm,
                            newPassword: e.target.value,
                          })
                        }
                        placeholder="••••••••"
                        className="pl-9 h-10"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">
                      Confirm Password *
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="password"
                        required
                        value={forgotForm.confirmPassword}
                        onChange={(e) =>
                          setForgotForm({
                            ...forgotForm,
                            confirmPassword: e.target.value,
                          })
                        }
                        placeholder="••••••••"
                        className="pl-9 h-10"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={isBusy}
                className="flex w-full items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white shadow-xs hover:opacity-95 disabled:opacity-60 cursor-pointer"
                style={{
                  backgroundColor: primaryColor,
                  borderRadius: `${radius / 16}rem`,
                }}
              >
                {forgotStep === 1
                  ? findUserMutation.isPending
                    ? "Verifying..."
                    : "Verify Phone Number"
                  : resetDirectMutation.isPending
                  ? "Updating Password..."
                  : "Reset Password"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setForgotStep(1);
                }}
                className="block w-full text-center text-xs font-semibold text-gray-500 hover:text-gray-900 cursor-pointer"
              >
                ← Back to Sign In
              </button>
            </form>
          ) : (
            <>
              {/* Mode Switcher */}
              <div className="grid grid-cols-2 rounded-lg border border-gray-200 bg-gray-50 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className={`py-2 rounded-md transition-all cursor-pointer ${
                    mode === "login"
                      ? "bg-white text-gray-900 shadow-xs"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className={`py-2 rounded-md transition-all cursor-pointer ${
                    mode === "register"
                      ? "bg-white text-gray-900 shadow-xs"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Google Sign-In */}
              <div className="flex flex-col items-center gap-3">
                <div
                  ref={googleBtnRef}
                  className="flex justify-center min-h-[44px] w-full"
                />
                <div className="relative w-full flex items-center justify-center">
                  <div className="border-t border-gray-200 w-full" />
                  <span className="bg-white px-3 text-[0.6875rem] uppercase tracking-wider text-gray-400 shrink-0">
                    or continue with credentials
                  </span>
                  <div className="border-t border-gray-200 w-full" />
                </div>
              </div>

              <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
            {mode === "register" ? (
              <>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Full Name *</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      placeholder="Aarav Sharma"
                      className="pl-9 h-10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    Email Address *
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      placeholder="you@example.com"
                      className="pl-9 h-10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    10-Digit Phone Number *
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      required
                      value={form.phone}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                        })
                      }
                      placeholder="9876543210"
                      className="pl-9 h-10"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">
                  Email or 10-Digit Phone *
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    required
                    name="customer-identifier"
                    autoComplete="off"
                    value={form.identifier}
                    onChange={(e) =>
                      setForm({ ...form, identifier: e.target.value })
                    }
                    placeholder="you@example.com or 9876543210"
                    className="pl-9 h-10"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium">Password *</Label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setForgotStep(1);
                    }}
                    className="text-xs font-semibold hover:underline cursor-pointer"
                    style={{ color: primaryColor }}
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type={showPassword ? "text" : "password"}
                  required
                  name="customer-password"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="••••••••"
                  className="pl-9 pr-9 h-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="flex w-full items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white shadow-xs hover:opacity-95 disabled:opacity-60 cursor-pointer"
              style={{
                backgroundColor: mode === "login" ? primaryColor : accentColor,
                borderRadius: `${radius / 16}rem`,
              }}
            >
              {mode === "login" ? (
                <>
                  <LogIn className="h-4 w-4" />
                  {customerLogin.isPending ? "Signing in..." : "Sign In"}
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  {customerRegister.isPending
                    ? "Creating account..."
                    : "Create Account"}
                </>
              )}
            </button>
          </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CustomerLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-gray-500">
          Loading sign-in...
        </div>
      }
    >
      <CustomerLoginContent />
    </Suspense>
  );
}
