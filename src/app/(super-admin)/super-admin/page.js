"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  HelpCircle,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Megaphone,
  PauseCircle,
  Plus,
  Search,
  Shield,
  Store,
  Users,
  X,
} from "lucide-react";
import { toast } from "@/lib/toast";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/formatters";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "shops", label: "All Shops", icon: Store },
  { id: "plans", label: "Plans & Billing", icon: CreditCard },
  { id: "templates", label: "Templates", icon: LayoutTemplate },
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "support", label: "Support", icon: HelpCircle },
  { id: "team", label: "My Team", icon: Users },
  { id: "permissions", label: "Permissions", icon: Shield },
];

const INITIAL_SHOPS = [
  {
    id: "SHP-101",
    name: "Kiran Electronics",
    owner: "Ramesh Patel",
    phone: "9876543210",
    domain: "kiran-electronics.digitalshowroom.in",
    plan: "Pro",
    status: "Active",
    orders: 342,
    revenue: 485000,
    joined: "12 Dec 2026",
  },
  {
    id: "SHP-102",
    name: "Verve Fashion Hub",
    owner: "Ananya Sharma",
    phone: "9811223344",
    domain: "verve-fashion.digitalshowroom.in",
    plan: "Starter",
    status: "Active",
    orders: 128,
    revenue: 164200,
    joined: "18 Dec 2026",
  },
  {
    id: "SHP-103",
    name: "FreshMart Groceries",
    owner: "Suresh Verma",
    phone: "9900112233",
    domain: "freshmart.digitalshowroom.in",
    plan: "Free Trial",
    status: "Pending",
    orders: 0,
    revenue: 0,
    joined: "01 Jan 2027",
  },
  {
    id: "SHP-104",
    name: "Crafty Home Decor",
    owner: "Meera Nair",
    phone: "9765432109",
    domain: "crafty-home.digitalshowroom.in",
    plan: "Enterprise",
    status: "Active",
    orders: 615,
    revenue: 912400,
    joined: "04 Nov 2026",
  },
  {
    id: "SHP-105",
    name: "Metro Footwear",
    owner: "Imran Khan",
    phone: "9822334455",
    domain: "metro-footwear.digitalshowroom.in",
    plan: "Starter",
    status: "Paused",
    orders: 54,
    revenue: 62000,
    joined: "20 Nov 2026",
  },
];

const INITIAL_PLANS = [
  {
    id: "plan-free",
    name: "Free Trial",
    price: 0,
    billing: "14 Days",
    productLimit: "25 Products",
    activeShops: 18,
  },
  {
    id: "plan-starter",
    name: "Starter",
    price: 499,
    billing: "Monthly",
    productLimit: "250 Products",
    activeShops: 64,
  },
  {
    id: "plan-pro",
    name: "Pro",
    price: 1499,
    billing: "Monthly",
    productLimit: "Unlimited Products",
    activeShops: 41,
  },
  {
    id: "plan-ent",
    name: "Enterprise",
    price: 4999,
    billing: "Yearly",
    productLimit: "Unlimited + Custom Domain",
    activeShops: 12,
  },
];

const INITIAL_TEMPLATES = [
  {
    id: "tpl-1",
    name: "Modern Minimal",
    category: "Fashion & Apparel",
    enabled: true,
    shopsUsing: 52,
  },
  {
    id: "tpl-2",
    name: "ElectroMart Pro",
    category: "Electronics & Gadgets",
    enabled: true,
    shopsUsing: 38,
  },
  {
    id: "tpl-3",
    name: "Fresh Basket",
    category: "Grocery & Daily Needs",
    enabled: true,
    shopsUsing: 27,
  },
  {
    id: "tpl-4",
    name: "Luxe Craft",
    category: "Home & Decor",
    enabled: false,
    shopsUsing: 9,
  },
];

const INITIAL_ANNOUNCEMENTS = [
  {
    id: "ann-1",
    title: "New Festive Theme Launched",
    message: "All Pro and Starter shops can now enable the Festive Banner.",
    date: "28 Dec 2026",
  },
  {
    id: "ann-2",
    title: "Scheduled Maintenance",
    message: "Brief 10-minute server upgrade on Sunday 2:00 AM IST.",
    date: "20 Dec 2026",
  },
];

const INITIAL_TICKETS = [
  {
    id: "TKT-201",
    shop: "Kiran Electronics",
    subject: "Need help connecting custom domain",
    status: "Open",
    date: "01 Jan 2027",
  },
  {
    id: "TKT-202",
    shop: "Verve Fashion Hub",
    subject: "Upgrade from Starter to Pro plan",
    status: "Open",
    date: "31 Dec 2026",
  },
  {
    id: "TKT-203",
    shop: "Crafty Home Decor",
    subject: "Invoice download question",
    status: "Resolved",
    date: "27 Dec 2026",
  },
];

const INITIAL_TEAM = [
  {
    id: "tm-1",
    name: "Arjun Mehta",
    email: "arjun@platform.in",
    role: "Super Admin",
  },
  {
    id: "tm-2",
    name: "Priya Nair",
    email: "priya@platform.in",
    role: "Support Manager",
  },
  {
    id: "tm-3",
    name: "Rohit Kapoor",
    email: "rohit@platform.in",
    role: "Sales & Onboarding",
  },
];

export default function SuperAdminPage() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const ok = localStorage.getItem("super_admin_demo_auth") === "1";
    if (!ok) {
      router.replace("/super-admin/login");
    } else {
      setAuthChecked(true);
    }
  }, [router]);

  const [activeTab, setActiveTab] = useState("overview");
  const [shops, setShops] = useState(INITIAL_SHOPS);
  const [shopSearch, setShopSearch] = useState("");
  const [shopStatusFilter, setShopStatusFilter] = useState("All");
  const [selectedShop, setSelectedShop] = useState(null);

  const [plans, setPlans] = useState(INITIAL_PLANS);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [planForm, setPlanForm] = useState({
    name: "",
    price: "",
    billing: "Monthly",
    productLimit: "",
  });

  const [templates, setTemplates] = useState(INITIAL_TEMPLATES);
  const [announcements, setAnnouncements] = useState(INITIAL_ANNOUNCEMENTS);
  const [annForm, setAnnForm] = useState({ title: "", message: "" });
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [team, setTeam] = useState(INITIAL_TEAM);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [teamForm, setTeamForm] = useState({
    name: "",
    email: "",
    role: "Support Manager",
  });
  const [permissions, setPermissions] = useState({
    "Super Admin": ["shops", "approve", "plans", "templates", "announcements", "support", "team"],
    "Support Manager": ["shops", "support", "announcements"],
    "Sales & Onboarding": ["shops", "approve", "plans"],
    Finance: ["shops", "plans"],
  });

  const filteredShops = useMemo(() => {
    const q = shopSearch.trim().toLowerCase();
    return shops.filter((s) => {
      if (shopStatusFilter !== "All" && s.status !== shopStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.owner.toLowerCase().includes(q) ||
        s.phone.includes(q)
      );
    });
  }, [shops, shopSearch, shopStatusFilter]);

  const activeShopsCount = shops.filter((s) => s.status === "Active").length;
  const pendingShopsCount = shops.filter((s) => s.status === "Pending").length;
  const totalGmv = shops.reduce((sum, s) => sum + s.revenue, 0);

  const updateShopStatus = (id, nextStatus) => {
    setShops((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: nextStatus } : s))
    );
    toast.success(`Shop status updated to ${nextStatus}`);
  };

  return (
    <div className="min-h-screen flex bg-page">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-card">
        <div className="flex h-14 items-center gap-2.5 border-b border-border px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground leading-none">
              Super Admin
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Platform Control
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-border p-3">
          <Link
            href="/admin/home"
            className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-xs font-medium text-foreground hover:bg-muted"
          >
            <span>Go to Store Admin</span>
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold text-foreground">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label || "Super Admin"}
            </h1>
            <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
              Demo Mode (Dummy Data)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-destructive"
              onClick={() => {
                localStorage.removeItem("super_admin_demo_auth");
                toast.success("Signed out of Super Admin");
                router.replace("/super-admin/login");
              }}
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </Button>
          </div>
          <div className="flex md:hidden items-center gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "rounded px-2 py-1 text-[11px] font-medium whitespace-nowrap",
                  activeTab === item.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 space-y-6 w-full">
          {/* ── OVERVIEW ───────────────────────────────────────────────── */}
          {activeTab === "overview" && (
            <>
              <StatCardGrid>
                <StatCard label="Total Shops" value={String(shops.length)} />
                <StatCard
                  label="Active Shops"
                  value={String(activeShopsCount)}
                />
                <StatCard
                  label="Pending Approvals"
                  value={String(pendingShopsCount)}
                />
                <StatCard
                  label="Total Platform GMV"
                  value={formatCurrency(totalGmv)}
                />
              </StatCardGrid>

              <div className="rounded-lg border border-border bg-card p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Recent Shop Signups</h2>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() => setActiveTab("shops")}
                  >
                    Manage All Shops
                  </Button>
                </div>
                <div className="divide-y divide-border text-xs">
                  {shops.slice(0, 4).map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between py-2.5"
                    >
                      <div>
                        <p className="font-semibold text-foreground">
                          {s.name}
                        </p>
                        <p className="text-muted-foreground">
                          {s.owner} · {s.plan}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "rounded px-2 py-0.5 text-[11px] font-semibold",
                          s.status === "Active"
                            ? "bg-emerald-50 text-emerald-700"
                            : s.status === "Pending"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {s.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ── ALL SHOPS ──────────────────────────────────────────────── */}
          {activeTab === "shops" && (
            <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    value={shopSearch}
                    onChange={(e) => setShopSearch(e.target.value)}
                    placeholder="Search shop, owner, phone..."
                    className="h-8 pl-8 pr-8 text-xs"
                  />
                  {shopSearch && (
                    <button
                      type="button"
                      onClick={() => setShopSearch("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {["All", "Active", "Pending", "Paused"].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setShopStatusFilter(st)}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs font-medium",
                        shopStatusFilter === st
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted"
                      )}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-muted/40 border-b border-border text-[11px] uppercase text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3">Shop</th>
                      <th className="px-4 py-3">Owner</th>
                      <th className="px-4 py-3">Plan</th>
                      <th className="px-4 py-3">Orders</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredShops.map((s) => (
                      <tr key={s.id} className="hover:bg-muted/30">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-foreground">
                            {s.name}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {s.domain}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p>{s.owner}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {s.phone}
                          </p>
                        </td>
                        <td className="px-4 py-3 font-medium">{s.plan}</td>
                        <td className="px-4 py-3">{s.orders}</td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              "rounded px-2 py-0.5 text-[11px] font-semibold",
                              s.status === "Active"
                                ? "bg-emerald-50 text-emerald-700"
                                : s.status === "Pending"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-muted text-muted-foreground"
                            )}
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {s.status !== "Active" ? (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 gap-1 text-xs"
                                onClick={() => updateShopStatus(s.id, "Active")}
                              >
                                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                                Approve
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 gap-1 text-xs"
                                onClick={() => updateShopStatus(s.id, "Paused")}
                              >
                                <PauseCircle className="h-3 w-3 text-amber-600" />
                                Pause
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs"
                              onClick={() => setSelectedShop(s)}
                            >
                              Details
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── PLANS & BILLING ────────────────────────────────────────── */}
          {activeTab === "plans" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Button
                  size="sm"
                  className="gap-1.5 text-xs"
                  onClick={() => setPlanModalOpen(true)}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create Plan
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {plans.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-lg border border-border bg-card p-5 shadow-sm space-y-2"
                  >
                    <p className="text-sm font-bold text-foreground">
                      {p.name}
                    </p>
                    <p className="text-2xl font-bold text-primary">
                      {p.price === 0 ? "Free" : formatCurrency(p.price)}
                      <span className="text-xs font-normal text-muted-foreground">
                        {" "}
                        / {p.billing}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {p.productLimit}
                    </p>
                    <p className="text-xs font-medium text-foreground pt-2 border-t border-border">
                      {p.activeShops} active shops
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── TEMPLATES ──────────────────────────────────────────────── */}
          {activeTab === "templates" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {templates.map((t) => (
                <div
                  key={t.id}
                  className="rounded-lg border border-border bg-card p-5 shadow-sm space-y-3"
                >
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.category}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Used by <strong>{t.shopsUsing}</strong> shops
                  </p>
                  <Button
                    size="sm"
                    variant={t.enabled ? "default" : "outline"}
                    className="w-full h-8 text-xs"
                    onClick={() => {
                      setTemplates((prev) =>
                        prev.map((item) =>
                          item.id === t.id
                            ? { ...item, enabled: !item.enabled }
                            : item
                        )
                      );
                      toast.success(
                        `${t.name} ${t.enabled ? "disabled" : "enabled"}`
                      );
                    }}
                  >
                    {t.enabled ? "Enabled" : "Disabled"}
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* ── ANNOUNCEMENTS ──────────────────────────────────────────── */}
          {activeTab === "announcements" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!annForm.title.trim() || !annForm.message.trim()) return;
                  setAnnouncements((prev) => [
                    {
                      id: `ann-${Date.now()}`,
                      title: annForm.title.trim(),
                      message: annForm.message.trim(),
                      date: "Just now",
                    },
                    ...prev,
                  ]);
                  setAnnForm({ title: "", message: "" });
                  toast.success("Announcement published to all shops.");
                }}
                className="rounded-lg border border-border bg-card p-5 shadow-sm space-y-3 text-xs"
              >
                <h2 className="text-sm font-semibold">Send Announcement</h2>
                <div className="space-y-1">
                  <Label className="text-xs">Title *</Label>
                  <Input
                    required
                    value={annForm.title}
                    onChange={(e) =>
                      setAnnForm({ ...annForm, title: e.target.value })
                    }
                    placeholder="New feature update"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Message *</Label>
                  <Textarea
                    required
                    rows={3}
                    value={annForm.message}
                    onChange={(e) =>
                      setAnnForm({ ...annForm, message: e.target.value })
                    }
                    placeholder="Write a notice for all shopkeepers..."
                  />
                </div>
                <Button type="submit" size="sm">
                  Publish Announcement
                </Button>
              </form>

              <div className="rounded-lg border border-border bg-card p-5 shadow-sm space-y-3">
                <h2 className="text-sm font-semibold">Sent Announcements</h2>
                <div className="divide-y divide-border text-xs">
                  {announcements.map((a) => (
                    <div key={a.id} className="py-2.5 space-y-1">
                      <div className="flex justify-between">
                        <p className="font-semibold">{a.title}</p>
                        <span className="text-muted-foreground">{a.date}</span>
                      </div>
                      <p className="text-muted-foreground">{a.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── SUPPORT ────────────────────────────────────────────────── */}
          {activeTab === "support" && (
            <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-muted/40 border-b border-border text-[11px] uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Ticket</th>
                    <th className="px-4 py-3">Shop</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {tickets.map((t) => (
                    <tr key={t.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-mono">{t.id}</td>
                      <td className="px-4 py-3 font-medium">{t.shop}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {t.subject}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "rounded px-2 py-0.5 text-[11px] font-semibold",
                            t.status === "Resolved"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          )}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {t.status !== "Resolved" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                            onClick={() => {
                              setTickets((prev) =>
                                prev.map((x) =>
                                  x.id === t.id
                                    ? { ...x, status: "Resolved" }
                                    : x
                                )
                              );
                              toast.success(`Ticket ${t.id} marked resolved`);
                            }}
                          >
                            Mark Resolved
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ── MY TEAM ────────────────────────────────────────────────── */}
          {activeTab === "team" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <Button
                  size="sm"
                  className="gap-1.5 text-xs"
                  onClick={() => setTeamModalOpen(true)}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Team Member
                </Button>
              </div>
              <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-muted/40 border-b border-border text-[11px] uppercase text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {team.map((m) => (
                      <tr key={m.id}>
                        <td className="px-4 py-3 font-medium">{m.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {m.email}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded bg-muted px-2 py-0.5 text-[11px] font-medium">
                            {m.role}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── PERMISSIONS ────────────────────────────────────────────── */}
          {activeTab === "permissions" && (
            <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
              <div className="border-b border-border px-4 py-3">
                <h2 className="text-sm font-semibold">Role Permissions</h2>
                <p className="text-xs text-muted-foreground">
                  Control what each Super Admin team role can access.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-muted/40 border-b border-border text-[11px] uppercase text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3">Permission</th>
                      {Object.keys(permissions).map((role) => (
                        <th key={role} className="px-4 py-3 text-center">
                          {role}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {[
                      ["shops", "View All Shops"],
                      ["approve", "Approve / Pause Shops"],
                      ["plans", "Manage Plans & Billing"],
                      ["templates", "Enable / Disable Templates"],
                      ["announcements", "Publish Announcements"],
                      ["support", "Resolve Support Tickets"],
                      ["team", "Manage Team Members"],
                    ].map(([permKey, permLabel]) => (
                      <tr key={permKey} className="hover:bg-muted/30">
                        <td className="px-4 py-3 font-medium">{permLabel}</td>
                        {Object.keys(permissions).map((role) => {
                          const checked = permissions[role].includes(permKey);
                          return (
                            <td key={role} className="px-4 py-3 text-center">
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={role === "Super Admin"}
                                onChange={() => {
                                  setPermissions((prev) => ({
                                    ...prev,
                                    [role]: checked
                                      ? prev[role].filter((p) => p !== permKey)
                                      : [...prev[role], permKey],
                                  }));
                                  toast.success(`Updated ${role} permissions`);
                                }}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Shop Details Modal */}
      <Dialog
        open={Boolean(selectedShop)}
        onOpenChange={(open) => !open && setSelectedShop(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedShop?.name}</DialogTitle>
          </DialogHeader>
          {selectedShop && (
            <div className="space-y-2 text-xs">
              <p>
                <strong>Owner:</strong> {selectedShop.owner}
              </p>
              <p>
                <strong>Phone:</strong> {selectedShop.phone}
              </p>
              <p>
                <strong>Domain:</strong> {selectedShop.domain}
              </p>
              <p>
                <strong>Plan:</strong> {selectedShop.plan}
              </p>
              <p>
                <strong>Total Orders:</strong> {selectedShop.orders}
              </p>
              <p>
                <strong>Revenue:</strong>{" "}
                {formatCurrency(selectedShop.revenue)}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Plan Modal */}
      <Dialog open={planModalOpen} onOpenChange={setPlanModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Subscription Plan</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPlans((prev) => [
                ...prev,
                {
                  id: `plan-${Date.now()}`,
                  name: planForm.name,
                  price: Number(planForm.price) || 0,
                  billing: planForm.billing,
                  productLimit: planForm.productLimit || "Unlimited",
                  activeShops: 0,
                },
              ]);
              setPlanModalOpen(false);
              setPlanForm({
                name: "",
                price: "",
                billing: "Monthly",
                productLimit: "",
              });
              toast.success("Plan created (demo)");
            }}
            className="space-y-3 text-xs"
          >
            <Input
              required
              placeholder="Plan Name (e.g. Growth)"
              value={planForm.name}
              onChange={(e) =>
                setPlanForm({ ...planForm, name: e.target.value })
              }
            />
            <Input
              required
              type="number"
              placeholder="Price (₹)"
              value={planForm.price}
              onChange={(e) =>
                setPlanForm({ ...planForm, price: e.target.value })
              }
            />
            <Input
              placeholder="Product Limit (e.g. 500 Products)"
              value={planForm.productLimit}
              onChange={(e) =>
                setPlanForm({ ...planForm, productLimit: e.target.value })
              }
            />
            <DialogFooter>
              <Button type="submit">Save Plan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Team Member Modal */}
      <Dialog open={teamModalOpen} onOpenChange={setTeamModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Team Member</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setTeam((prev) => [
                ...prev,
                { id: `tm-${Date.now()}`, ...teamForm },
              ]);
              setTeamModalOpen(false);
              setTeamForm({ name: "", email: "", role: "Support Manager" });
              toast.success("Team member added (demo)");
            }}
            className="space-y-3 text-xs"
          >
            <Input
              required
              placeholder="Full Name"
              value={teamForm.name}
              onChange={(e) =>
                setTeamForm({ ...teamForm, name: e.target.value })
              }
            />
            <Input
              required
              type="email"
              placeholder="Email"
              value={teamForm.email}
              onChange={(e) =>
                setTeamForm({ ...teamForm, email: e.target.value })
              }
            />
            <Input
              placeholder="Role"
              value={teamForm.role}
              onChange={(e) =>
                setTeamForm({ ...teamForm, role: e.target.value })
              }
            />
            <DialogFooter>
              <Button type="submit">Add Member</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
