"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowLeft, Eye, EyeOff, ShieldAlert } from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAdmin } from "@/services/auth.service";
import { useAuthStore } from "@/store/useAuthStore";

const LOCKOUT_SEQUENCE = [0, 0, 0, 30, 60, 300];
const getLockDuration = (n) =>
  LOCKOUT_SEQUENCE[Math.min(n, LOCKOUT_SEQUENCE.length - 1)];
const LOCK_STORAGE_KEY = "lr_admin_lock";

const readLock = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCK_STORAGE_KEY) || "null");
  } catch {
    return null;
  }
};
const writeLock = (d) => {
  try {
    localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify(d));
  } catch {}
};
const clearLock = () => {
  try {
    localStorage.removeItem(LOCK_STORAGE_KEY);
  } catch {}
};

const formatLockTime = (s) => {
  if (s >= 60) {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return r > 0 ? `${m}m ${r}s` : `${m}m`;
  }
  return `${s}s`;
};

export default function AdminLoginPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);
  const [failCount, setFailCount] = useState(0);

  const lockTimerRef = useRef(null);
  const hasRedirected = useRef(false);

  useEffect(() => {
    if (hasHydrated && isAuthenticated && !hasRedirected.current) {
      hasRedirected.current = true;
      router.replace("/admin/home");
    }
  }, [hasHydrated, isAuthenticated, router]);

  useEffect(() => {
    const saved = readLock();
    if (saved) {
      const remaining = Math.ceil((saved.unlocksAt - Date.now()) / 1000);
      if (remaining > 0) {
        setFailCount(saved.failCount);
        setLockSecondsLeft(remaining);
      } else {
        clearLock();
      }
    }
    return () => {
      if (lockTimerRef.current) clearInterval(lockTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (lockTimerRef.current) clearInterval(lockTimerRef.current);
    if (lockSecondsLeft > 0) {
      lockTimerRef.current = setInterval(() => {
        setLockSecondsLeft((s) => {
          if (s <= 1) {
            clearInterval(lockTimerRef.current);
            clearLock();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => {
      if (lockTimerRef.current) clearInterval(lockTimerRef.current);
    };
  }, [lockSecondsLeft]);

  const startLock = (newFailCount) => {
    const duration = getLockDuration(newFailCount);
    if (duration > 0) {
      writeLock({
        failCount: newFailCount,
        unlocksAt: Date.now() + duration * 1000,
      });
      setLockSecondsLeft(duration);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (lockSecondsLeft > 0 || isLoading) return;
    setError("");
    setIsLoading(true);
    try {
      const res = await loginAdmin({ identifier: email, password });
      clearLock();
      setFailCount(0);
      setLockSecondsLeft(0);
      login(res);
      toast.success(`Welcome back ${res?.user?.name || email}!`);
      hasRedirected.current = true;
      router.replace("/admin/home");
    } catch (err) {
      const newFail = failCount + 1;
      const duration = getLockDuration(newFail);
      const serverMsg = err?.message || "Invalid credentials.";
      const displayMsg =
        duration > 0
          ? `Too many attempts. Locked for ${formatLockTime(duration)}.`
          : serverMsg;
      setFailCount(newFail);
      startLock(newFail);
      setError(displayMsg);
      toast.error(displayMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const isLocked = lockSecondsLeft > 0;
  const attemptsLeft = 3 - failCount;
  const showWarning = failCount > 0 && failCount < 3 && !isLocked;

  return (
    <div className="min-h-screen bg-page flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Storefront
          </Link>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/digiventurex-logo.jpg"
              alt="DigiVentureX"
              className="h-36 w-auto object-contain mix-blend-multiply"
            />
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Admin Portal Sign In
            </h1>
            <p className="text-xs text-muted-foreground">
              Sign in to manage orders, catalog, and customize your storefront.
            </p>
          </div>

          {isLocked && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Account temporarily locked</p>
                <p>Try again in {formatLockTime(lockSecondsLeft)}</p>
              </div>
            </div>
          )}

          {showWarning && (
            <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800 text-center font-medium">
              {attemptsLeft} attempt{attemptsLeft !== 1 ? "s" : ""} left before lockout
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email" className="text-xs font-medium">
                Email or Phone
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="admin-email"
                  type="text"
                  required
                  disabled={isLocked}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email or Phone Number"
                  className="pl-9 h-10 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-password" className="text-xs font-medium">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  disabled={isLocked}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-9 pr-9 h-10 text-sm"
                />
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground disabled:opacity-40"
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

            {error && !isLocked && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-10 font-medium"
              disabled={isLoading || isLocked}
            >
              {isLoading
                ? "Signing in..."
                : isLocked
                ? `Locked — ${formatLockTime(lockSecondsLeft)}`
                : "Sign in to Admin"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
