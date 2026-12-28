"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  Download,
  Heart,
  RefreshCw,
  Search,
  ShoppingCart,
  Smartphone,
  X,
} from "lucide-react";
import { toast } from "@/lib/toast";
import api, { AUTH_CONTEXT_ADMIN } from "@/services/api";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import ErrorState from "@/components/common/ErrorState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { exportToCsv } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const ADMIN_CFG = { authContext: AUTH_CONTEXT_ADMIN };

const LIST_FILTERS = [
  { id: "all", label: "All" },
  { id: "app_and_notif", label: "App + Notifications" },
  { id: "notif_on", label: "Notifications on" },
  { id: "notif_off", label: "Notifications off" },
  { id: "app_on", label: "App installed" },
  { id: "app_off", label: "App not installed" },
];

function formatDateTime(iso) {
  if (!iso) return { date: "—", time: "" };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: "—", time: "" };
  return {
    date: new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d),
    time: new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(d),
  };
}

export default function CustomersPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [listFilter, setListFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);
  const limit = 50;

  const { data: res, isLoading, isFetching, isError, error, refetch } =
    useQuery({
      queryKey: ["admin-customers", page, search, listFilter],
      queryFn: () =>
        api.get("/admin/analytics/users", {
          params: {
            page,
            limit,
            ...(search.trim() ? { search: search.trim() } : {}),
            ...(listFilter !== "all" ? { filter: listFilter } : {}),
          },
          ...ADMIN_CFG,
        }),
      placeholderData: (prev) => prev,
    });

  const filteredUsers = useMemo(
    () => res?.users || res?.data?.users || res?.data || [],
    [res]
  );
  const rawUsers = filteredUsers;

  const hasNotif = (u) =>
    Boolean(u?.hasPushSubscription || u?.notificationsOn || (u?.pushTokens?.length ?? 0) > 0);
  const hasApp = (u) =>
    Boolean(u?.hasPwaInstalled || u?.appInstalled || u?.pwaInstalled);

  const totalCount = Number(res?.pagination?.total ?? res?.total ?? rawUsers.length);
  const notifOnCount = rawUsers.filter(hasNotif).length;
  const appOnCount = rawUsers.filter(hasApp).length;
  const appAndNotifCount = rawUsers.filter((u) => hasApp(u) && hasNotif(u)).length;
  const totalPages = Number(res?.pagination?.totalPages ?? res?.totalPages ?? 1);

  const toggleSelectAll = () => {
    const ids = filteredUsers.map((u) => u._id || u.id).filter(Boolean);
    if (ids.length > 0 && selectedIds.length === ids.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(ids);
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <PageShell>
      <PageHeader
        title="Customers (Leads)"
        description="Customer list with notification and app-install status."
        actions={[
          {
            label: "Refresh",
            icon: RefreshCw,
            variant: "outline",
            onClick: () => refetch(),
          },
          {
            label: "Export Data",
            icon: Download,
            onClick: () => {
              const rows = filteredUsers.map((u) => ({
                name: u.name || "—",
                email: u.email || "—",
                phone: u.phone || "—",
                notifications: hasNotif(u) ? "On" : "Off",
                app: hasApp(u) ? "Installed" : "Not installed",
                cartCount: u.cartCount ?? u.cartItemsCount ?? 0,
                wishlistCount: u.wishlistCount ?? u.wishlistItemsCount ?? 0,
              }));
              exportToCsv("customers.csv", rows, [
                { label: "Name", key: "name" },
                { label: "Email", key: "email" },
                { label: "Phone", key: "phone" },
                { label: "Notifications", key: "notifications" },
                { label: "App", key: "app" },
                { label: "Cart", key: "cartCount" },
                { label: "Wishlist", key: "wishlistCount" },
              ]);
              toast.success("Customers exported.");
            },
          },
        ]}
      />

      <StatCardGrid>
        <StatCard label="Total" value={String(totalCount)} isLoading={isLoading} />
        <StatCard
          label="Notifications On"
          value={String(notifOnCount)}
          isLoading={isLoading}
        />
        <StatCard
          label="App Installed"
          value={String(appOnCount)}
          isLoading={isLoading}
        />
        <StatCard
          label="App + Notifications"
          value={String(appAndNotifCount)}
          isLoading={isLoading}
        />
      </StatCardGrid>

      <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
        {/* Filter Pills + Search */}
        <div className="space-y-3 border-b border-border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {LIST_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setListFilter(f.id);
                    setPage(1);
                  }}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium border transition-colors",
                    listFilter === f.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-muted-foreground border-border hover:bg-muted"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {filteredUsers.length} shown
            </span>
          </div>

          <div className="flex items-center gap-2 max-w-md">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setSearch(searchInput.trim());
                    setPage(1);
                  }
                }}
                placeholder="Search name, email, phone..."
                className="h-8 pl-8 pr-8 text-xs"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setSearch("");
                    setPage(1);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <Button
              size="sm"
              variant="secondary"
              className="h-8 text-xs"
              onClick={() => {
                setSearch(searchInput.trim());
                setPage(1);
              }}
            >
              Search
            </Button>
          </div>
        </div>

        {isError ? (
          <ErrorState
            title="Failed to load customers"
            message={error?.message || "Unable to fetch customers."}
            onRetry={refetch}
          />
        ) : isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No customers found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-muted/40 border-b border-border text-[11px] uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={
                        filteredUsers.length > 0 &&
                        selectedIds.length === filteredUsers.length
                      }
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Notifications</th>
                  <th className="px-4 py-3">App</th>
                  <th className="px-4 py-3">Cart / Wish</th>
                  <th className="px-4 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredUsers.map((u) => {
                  const id = u._id || u.id;
                  const notif = hasNotif(u);
                  const app = hasApp(u);
                  const cartCount = u.cartCount ?? u.cartItemsCount ?? 0;
                  const wishCount = u.wishlistCount ?? u.wishlistItemsCount ?? 0;
                  const dt = formatDateTime(u.createdAt);
                  const initial = String(u.name || u.email || "U")
                    .trim()
                    .charAt(0)
                    .toUpperCase();

                  return (
                    <tr
                      key={id}
                      className={cn(
                        "hover:bg-muted/30",
                        selectedIds.includes(id) && "bg-primary/5"
                      )}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(id)}
                          onChange={() => toggleSelectOne(id)}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/10 text-primary font-semibold flex items-center justify-center shrink-0">
                            {initial}
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">
                              {u.name || "—"}
                            </p>
                            {u.email && (
                              <p className="text-[11px] text-muted-foreground">
                                {u.email}
                              </p>
                            )}
                            {u.phone && (
                              <p className="text-[11px] text-muted-foreground">
                                {u.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium",
                            notif
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          <Bell className="h-3 w-3" />
                          {notif ? "On" : "Off"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium",
                            app
                              ? "bg-blue-50 text-blue-700"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          <Smartphone className="h-3 w-3" />
                          {app ? "Installed" : "Not installed"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="inline-flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                            <ShoppingCart className="h-3 w-3" />
                            {cartCount}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                            <Heart className="h-3 w-3" />
                            {wishCount}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-foreground">{dt.date}</p>
                        {dt.time && (
                          <p className="text-[11px] text-muted-foreground">
                            {dt.time}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs">
            <span className="text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                disabled={page >= totalPages || isFetching}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}
