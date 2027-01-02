"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Eye } from "lucide-react";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import ErrorState from "@/components/common/ErrorState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAdminOrdersList,
  useAdminOrdersSummary,
} from "@/hooks/useOrders";
import {
  useAdminActiveProductsCount,
  useAdminLowStockProducts,
  useAdminProducts,
} from "@/hooks/useProducts";
import { formatCurrency } from "@/lib/formatters";

const CHART_COLORS = [
  "#2563EB",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
];

function formatShortDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    day: "numeric",
  }).format(d);
}

export default function HomePage() {
  const router = useRouter();

  const { data: productsRes, isLoading: prodLoading } = useAdminProducts({
    page: 1,
    limit: 50,
  });
  const { data: activeRes } = useAdminActiveProductsCount();
  const { data: lowStockRes } = useAdminLowStockProducts(
    { page: 1, limit: 20 },
    true
  );
  const { data: summaryRes, isLoading: summaryLoading } =
    useAdminOrdersSummary({});
  const {
    data: ordersRes,
    isLoading: ordersLoading,
    isError: ordersIsError,
    error: ordersError,
    refetch: refetchOrders,
  } = useAdminOrdersList({ page: 1, limit: 10, sortBy: "createdAt", sortOrder: "desc" });

  const products = useMemo(
    () => productsRes?.products || [],
    [productsRes]
  );
  const orders = useMemo(
    () => ordersRes?.data?.orders || [],
    [ordersRes]
  );
  const cards = summaryRes?.data?.cards || {};

  // 1. Category Distribution (PieChart)
  const categoryData = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      const name = p?.category?.name || "Uncategorized";
      map.set(name, (map.get(name) || 0) + 1);
    }
    return Array.from(map, ([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [products]);

  // 2. Top Products by Stock Value (BarChart)
  const topProductsData = useMemo(() => {
    return products
      .filter((p) => p?.status === "active")
      .map((p) => {
        const value = (p.variants || []).reduce((sum, v) => {
          const price = v.price?.sale || v.price?.base || 0;
          const qty = v.inventory?.quantity || 0;
          return sum + price * qty;
        }, 0);
        return {
          name:
            String(p.name || "Product").length > 16
              ? `${String(p.name).slice(0, 16)}…`
              : p.name,
          value,
        };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [products]);

  // 3. Recent Orders Revenue Trend (AreaChart)
  const revenueTrendData = useMemo(() => {
    const byDay = new Map();
    for (const o of [...orders].reverse()) {
      const day = formatShortDate(o.createdAt);
      byDay.set(day, (byDay.get(day) || 0) + Number(o.amountInr || 0));
    }
    return Array.from(byDay, ([date, revenue]) => ({ date, revenue }));
  }, [orders]);

  return (
    <PageShell>
      <PageHeader
        title="Home"
        description="Store analytics overview, category distribution, and recent orders."
      />

      <StatCardGrid>
        <StatCard
          label="Total Products"
          value={String(productsRes?.totalProducts ?? productsRes?.total ?? 0)}
          isLoading={prodLoading}
        />
        <StatCard
          label="Active Products"
          value={String(activeRes?.total ?? activeRes?.products?.length ?? 0)}
          isLoading={prodLoading}
        />
        <StatCard
          label="Low Stock"
          value={String(lowStockRes?.total ?? lowStockRes?.count ?? 0)}
          isLoading={prodLoading}
        />
        <StatCard
          label="Total Revenue"
          value={formatCurrency(cards.totalRevenueInr ?? cards.revenue ?? 0)}
          isLoading={summaryLoading}
        />
      </StatCardGrid>

      {/* Charts Grid */}
      <div className="mb-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Pie Chart: Category Distribution */}
        <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
            Category Distribution
          </h2>
          {prodLoading ? (
            <Skeleton className="h-60 w-full" />
          ) : categoryData.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-xs text-muted-foreground">
              No category data
            </div>
          ) : (
            <div className="h-60">
              <Doughnut
                data={{
                  labels: categoryData.map((d) => d.name),
                  datasets: [
                    {
                      data: categoryData.map((d) => d.value),
                      backgroundColor: CHART_COLORS,
                      borderWidth: 2,
                      borderColor: "#ffffff",
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: "62%",
                  plugins: {
                    legend: {
                      position: "bottom",
                      labels: { boxWidth: 10, font: { size: 11 } },
                    },
                    tooltip: {
                      backgroundColor: "#ffffff",
                      titleColor: "#0f172a",
                      bodyColor: "#475569",
                      borderColor: "#e2e8f0",
                      borderWidth: 1,
                      padding: 10,
                      cornerRadius: 8,
                      usePointStyle: true,
                      callbacks: {
                        label: (ctx) => ` ${ctx.label}: ${ctx.raw} products`,
                      },
                    },
                  },
                }}
              />
            </div>
          )}
        </div>

        {/* Bar Chart: Top Products by Stock Value */}
        <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
            Top Products (Stock Value)
          </h2>
          {prodLoading ? (
            <Skeleton className="h-60 w-full" />
          ) : topProductsData.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-xs text-muted-foreground">
              No product data
            </div>
          ) : (
            <div className="h-60">
              <Bar
                data={{
                  labels: topProductsData.map((d) => d.name),
                  datasets: [
                    {
                      label: "Stock Value (₹)",
                      data: topProductsData.map((d) => d.value),
                      backgroundColor: "#2563EB",
                      borderRadius: 6,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  interaction: { mode: "index", intersect: false },
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      backgroundColor: "#ffffff",
                      titleColor: "#0f172a",
                      bodyColor: "#475569",
                      borderColor: "#e2e8f0",
                      borderWidth: 1,
                      padding: 10,
                      cornerRadius: 8,
                      usePointStyle: true,
                      callbacks: {
                        label: (ctx) => ` ${formatCurrency(ctx.raw)}`,
                      },
                    },
                  },
                  scales: {
                    x: { grid: { display: false }, ticks: { font: { size: 10 } } },
                    y: { ticks: { font: { size: 10 } } },
                  },
                }}
              />
            </div>
          )}
        </div>

        {/* Line Chart: Recent Order Revenue */}
        <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
            Recent Revenue Trend
          </h2>
          {ordersLoading ? (
            <Skeleton className="h-60 w-full" />
          ) : revenueTrendData.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-xs text-muted-foreground">
              No order data
            </div>
          ) : (
            <div className="h-60">
              <Line
                data={{
                  labels: revenueTrendData.map((d) => d.date),
                  datasets: [
                    {
                      label: "Revenue (₹)",
                      data: revenueTrendData.map((d) => d.revenue),
                      borderColor: "#10B981",
                      backgroundColor: "rgba(16, 185, 129, 0.14)",
                      fill: true,
                      tension: 0.35,
                      pointRadius: 4,
                      pointHoverRadius: 6,
                      pointHitRadius: 20,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  interaction: { mode: "index", intersect: false },
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      backgroundColor: "#ffffff",
                      titleColor: "#0f172a",
                      bodyColor: "#475569",
                      borderColor: "#e2e8f0",
                      borderWidth: 1,
                      padding: 10,
                      cornerRadius: 8,
                      usePointStyle: true,
                      callbacks: {
                        label: (ctx) => ` ${formatCurrency(ctx.raw)}`,
                      },
                    },
                  },
                  scales: {
                    x: { grid: { display: false }, ticks: { font: { size: 10 } } },
                    y: { ticks: { font: { size: 10 } } },
                  },
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold text-foreground">
            Recent Orders
          </h2>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs"
            onClick={() => router.push("/admin/orders")}
          >
            View All Orders
          </Button>
        </div>

        {ordersIsError ? (
          <ErrorState
            title="Failed to load orders"
            message={ordersError?.message || "Unable to fetch recent orders."}
            onRetry={refetchOrders}
          />
        ) : ordersLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">
            No recent orders.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-muted/40 border-b border-border text-[11px] uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => (
                  <tr
                    key={o.orderId}
                    onClick={() =>
                      router.push(
                        `/admin/orders/${encodeURIComponent(String(o.orderId))}`
                      )
                    }
                    className="cursor-pointer hover:bg-muted/30"
                  >
                    <td className="px-4 py-3 font-medium text-primary">
                      {o.orderIdDisplay || o.orderId}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {o.contactPhone || "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatShortDate(o.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {formatCurrency(o.amountInr)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="rounded bg-muted px-2 py-0.5 text-[11px] font-medium">
                        {o.fulfillmentLabel || o.orderStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(
                            `/admin/orders/${encodeURIComponent(String(o.orderId))}`
                          );
                        }}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageShell>
  );
}
