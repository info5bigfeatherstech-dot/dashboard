"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar as CalendarIcon,
  ChevronDown,
  Download,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { format, parse } from "date-fns";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import ErrorState from "@/components/common/ErrorState";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import AdminOrderRowActions from "@/components/orders/AdminOrderRowActions";
import {
  useAdminAutoSyncOrderStatuses,
  useAdminBulkCancel,
  useAdminBulkConfirm,
  useAdminBulkSchedulePickup,
  useAdminBulkShipNow,
  useAdminBulkSyncShiprocket,
  useAdminOrdersList,
  useAdminOrdersSummary,
  useAdminPickupCalendar,
} from "@/hooks/useOrders";
import {
  downloadBulkLabelsZip,
  downloadBulkManifestsZip,
  downloadBulkTaxInvoicesZip,
  downloadOrdersReport,
} from "@/services/orders.service";
import {
  DEFAULT_ORDER_TAB_LABEL,
  ORDER_TAB_LABEL_TO_BUCKET,
  ORDER_TAB_ORDER,
  canAdminBulkCancelOrderRow,
  canAdminBulkConfirmOrderRow,
  canAdminBulkDownloadLabelOrderRow,
  canAdminBulkDownloadManifestOrderRow,
  canAdminBulkSchedulePickupOrderRow,
  canAdminBulkShipNowOrderRow,
  canAdminBulkSyncShiprocketOrderRow,
  isPostConfirmOrderStatus,
} from "@/utils/adminOrderFulfillmentEligibility";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

function toLocalYmd(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function localDateStrToStartIso(dateStr) {
  if (!dateStr) return undefined;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d, 0, 0, 0, 0).toISOString();
}

function localDateStrToEndIso(dateStr) {
  if (!dateStr) return undefined;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d, 23, 59, 59, 999).toISOString();
}

function formatDateTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

function formatSrpid(row) {
  const d = String(row?.shiprocketPickupIdDisplay || "").trim();
  if (/^SRPID-/i.test(d)) return d.toUpperCase();
  if (d) return d.startsWith("SRPID") ? d : `SRPID-${d.replace(/\D/g, "") || d}`;
  const raw = String(row?.shiprocketPickupId || "").trim();
  if (!raw) return "";
  if (/^SRPID-/i.test(raw)) return raw.toUpperCase();
  const digits = raw.replace(/\D/g, "");
  return digits ? `SRPID-${digits}` : raw;
}

export default function OrdersPage() {
  const router = useRouter();

  const [activeTabLabel, setActiveTabLabel] = useState(DEFAULT_ORDER_TAB_LABEL);
  const [datePreset, setDatePreset] = useState("none");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [appliedCustomFrom, setAppliedCustomFrom] = useState("");
  const [appliedCustomTo, setAppliedCustomTo] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 20;

  const [selectedOrderIds, setSelectedOrderIds] = useState([]);
  const [bulkPickupOpen, setBulkPickupOpen] = useState(false);
  const [bulkPickupDate, setBulkPickupDate] = useState("");
  const [bulkLabelOpen, setBulkLabelOpen] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);

  const searchActive = Boolean(search.trim());
  const dateFilterActive = datePreset !== "none" && !searchActive;

  const dateQueryArgs = useMemo(() => {
    if (searchActive) return {};
    if (datePreset === "none") return { rangePreset: "all" };
    if (datePreset === "today") {
      const today = toLocalYmd(new Date());
      return {
        rangePreset: "today",
        from: localDateStrToStartIso(today),
        to: localDateStrToEndIso(today),
      };
    }
    if (datePreset === "last7") return { rangePreset: "last7" };
    if (datePreset === "last30") return { rangePreset: "last30" };
    if (datePreset === "custom" && appliedCustomFrom && appliedCustomTo) {
      return {
        rangePreset: "custom",
        from: localDateStrToStartIso(appliedCustomFrom),
        to: localDateStrToEndIso(appliedCustomTo),
      };
    }
    return { rangePreset: "all" };
  }, [datePreset, appliedCustomFrom, appliedCustomTo, searchActive]);

  const listParams = useMemo(() => {
    const bucket = ORDER_TAB_LABEL_TO_BUCKET[activeTabLabel] || "new";
    return {
      page,
      limit,
      sortBy: "createdAt",
      sortOrder: "desc",
      ...(searchActive ? { search } : {}),
      ...(!dateFilterActive && !searchActive ? { bucket } : {}),
      ...dateQueryArgs,
    };
  }, [activeTabLabel, page, limit, search, searchActive, dateFilterActive, dateQueryArgs]);

  const {
    data: summaryRes,
    isLoading: summaryLoading,
    refetch: refetchSummary,
  } = useAdminOrdersSummary(dateQueryArgs);

  const {
    data: listRes,
    isLoading: listLoading,
    isFetching: listFetching,
    isError: listIsError,
    error: listError,
    refetch: refetchList,
  } = useAdminOrdersList(listParams);

  const autoSync = useAdminAutoSyncOrderStatuses();
  const bulkConfirm = useAdminBulkConfirm();
  const bulkCancel = useAdminBulkCancel();
  const bulkShipNow = useAdminBulkShipNow();
  const bulkSchedulePickup = useAdminBulkSchedulePickup();
  const bulkSyncShiprocket = useAdminBulkSyncShiprocket();

  const { data: pickupCalRes } = useAdminPickupCalendar(
    { daysAhead: 45 },
    bulkPickupOpen
  );
  const allowedPickupDates = useMemo(
    () =>
      Array.isArray(pickupCalRes?.calendar?.allowedDates)
        ? pickupCalRes.calendar.allowedDates
        : [],
    [pickupCalRes]
  );

  useEffect(() => {
    if (bulkPickupOpen && pickupCalRes?.calendar?.defaultDate) {
      setBulkPickupDate(pickupCalRes.calendar.defaultDate);
    }
  }, [bulkPickupOpen, pickupCalRes]);

  const summary = summaryRes?.data || {};
  const countsByBucket = summary.countsByBucket || {};
  const cards = summary.cards || {};
  const listPayload = listRes?.data || {};
  const orders = listPayload.orders || [];
  const pagination = listPayload.pagination || null;

  useEffect(() => {
    setSelectedOrderIds([]);
  }, [activeTabLabel, page, search, datePreset]);

  const selectedRows = useMemo(
    () => orders.filter((o) => selectedOrderIds.includes(o.orderId)),
    [orders, selectedOrderIds]
  );

  const eligibleConfirmIds = useMemo(
    () => selectedRows.filter(canAdminBulkConfirmOrderRow).map((o) => o.orderId),
    [selectedRows]
  );
  const eligibleCancelIds = useMemo(
    () => selectedRows.filter(canAdminBulkCancelOrderRow).map((o) => o.orderId),
    [selectedRows]
  );
  const eligibleShipIds = useMemo(
    () => selectedRows.filter(canAdminBulkShipNowOrderRow).map((o) => o.orderId),
    [selectedRows]
  );
  const eligibleSyncIds = useMemo(
    () => selectedRows.filter(canAdminBulkSyncShiprocketOrderRow).map((o) => o.orderId),
    [selectedRows]
  );
  const eligiblePickupIds = useMemo(
    () => selectedRows.filter(canAdminBulkSchedulePickupOrderRow).map((o) => o.orderId),
    [selectedRows]
  );
  const eligibleManifestIds = useMemo(
    () => selectedRows.filter(canAdminBulkDownloadManifestOrderRow).map((o) => o.orderId),
    [selectedRows]
  );
  const eligibleLabelIds = useMemo(
    () => selectedRows.filter(canAdminBulkDownloadLabelOrderRow).map((o) => o.orderId),
    [selectedRows]
  );
  const eligibleInvoiceIds = useMemo(
    () =>
      selectedRows
        .filter((r) => isPostConfirmOrderStatus(r?.orderStatus))
        .map((o) => o.orderId),
    [selectedRows]
  );

  const toggleSelectAll = () => {
    const ids = orders.map((o) => o.orderId);
    if (ids.length > 0 && selectedOrderIds.length === ids.length) {
      setSelectedOrderIds([]);
    } else {
      setSelectedOrderIds(ids);
    }
  };

  const toggleSelectOrder = (id) => {
    setSelectedOrderIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleDatePresetChange = (v) => {
    setDatePreset(v);
    setPage(1);
    if (v === "custom") {
      const toD = new Date();
      const fromD = new Date(toD.getTime() - 6 * 24 * 60 * 60 * 1000);
      const fromStr = toLocalYmd(fromD);
      const toStr = toLocalYmd(toD);
      setCustomFrom(fromStr);
      setCustomTo(toStr);
      setAppliedCustomFrom(fromStr);
      setAppliedCustomTo(toStr);
    }
  };

  const handleApplyCustomRange = () => {
    if (!customFrom || !customTo) {
      toast.error("Select both start and end dates.");
      return;
    }
    if (customFrom > customTo) {
      toast.error("Start date must be on or before end date.");
      return;
    }
    setAppliedCustomFrom(customFrom);
    setAppliedCustomTo(customTo);
    setPage(1);
  };

  const handleAutoSync = async () => {
    try {
      const res = await autoSync.mutateAsync(dateQueryArgs);
      const synced = res?.data?.summary?.synced ?? 0;
      toast.success(
        synced > 0
          ? `Synced ${synced} order(s) from courier.`
          : "All orders are up to date."
      );
      refetchList();
      refetchSummary();
    } catch (err) {
      toast.error(err?.message || "Sync failed.");
    }
  };

  const handleExportReport = async () => {
    try {
      await downloadOrdersReport(listParams);
      toast.success("Orders report downloaded.");
    } catch (err) {
      toast.error(err?.message || "Failed to export report.");
    }
  };

  const runBulkAction = async (kind) => {
    setBulkBusy(true);
    try {
      if (kind === "confirm") {
        const res = await bulkConfirm.mutateAsync({ orderIds: eligibleConfirmIds });
        const s = res?.summary || {};
        toast.success(
          `Confirmed: ${s.completed ?? 0} completed, ${s.failed ?? 0} failed`
        );
      } else if (kind === "cancel") {
        if (!window.confirm(`Cancel ${eligibleCancelIds.length} pending order(s)?`)) {
          return;
        }
        const res = await bulkCancel.mutateAsync({ orderIds: eligibleCancelIds });
        const s = res?.summary || {};
        toast.success(
          `Cancelled: ${s.completed ?? 0} completed, ${s.failed ?? 0} failed`
        );
      } else if (kind === "ship") {
        const res = await bulkShipNow.mutateAsync({ orderIds: eligibleShipIds });
        const s = res?.summary || {};
        toast.success(
          `Ship now: ${s.completed ?? 0} completed, ${s.failed ?? 0} failed`
        );
      } else if (kind === "sync") {
        const res = await bulkSyncShiprocket.mutateAsync({
          orderIds: eligibleSyncIds,
        });
        const s = res?.summary || {};
        toast.success(
          `Refresh Shiprocket: ${s.completed ?? 0} completed, ${s.failed ?? 0} failed`
        );
      } else if (kind === "manifestsZip") {
        await downloadBulkManifestsZip(eligibleManifestIds);
        toast.success("Manifests ZIP downloaded.");
      } else if (kind === "invoicesZip") {
        await downloadBulkTaxInvoicesZip(eligibleInvoiceIds);
        toast.success("Tax invoices ZIP downloaded.");
      }
      setSelectedOrderIds([]);
    } catch (err) {
      toast.error(err?.message || "Bulk action failed.");
    } finally {
      setBulkBusy(false);
    }
  };

  const handleBulkPickupSubmit = async () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(bulkPickupDate)) {
      toast.error("Choose a valid pickup date.");
      return;
    }
    setBulkBusy(true);
    try {
      const res = await bulkSchedulePickup.mutateAsync({
        orderIds: eligiblePickupIds,
        pickupDate: bulkPickupDate,
      });
      const s = res?.summary || {};
      toast.success(
        `Pickup scheduled: ${s.completed ?? 0} completed, ${s.failed ?? 0} failed`
      );
      setBulkPickupOpen(false);
      setSelectedOrderIds([]);
    } catch (err) {
      toast.error(err?.message || "Bulk pickup failed.");
    } finally {
      setBulkBusy(false);
    }
  };

  const handleBulkLabelsZip = async (labelSource) => {
    setBulkBusy(true);
    try {
      await downloadBulkLabelsZip(eligibleLabelIds, labelSource);
      toast.success("Shipping labels ZIP downloaded.");
      setBulkLabelOpen(false);
      setSelectedOrderIds([]);
    } catch (err) {
      toast.error(err?.message || "Failed to download labels ZIP.");
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <PageShell>
      <PageHeader
        title="Orders"
        actions={[
          {
            label: autoSync.isPending ? "Syncing..." : "Sync Statuses",
            icon: RefreshCw,
            variant: "outline",
            onClick: handleAutoSync,
          },
          {
            label: "Order Report",
            icon: Download,
            onClick: handleExportReport,
          },
        ]}
      />

      {/* Date Range Filter */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            disabled={searchActive}
            className="inline-flex h-9 items-center justify-between gap-2 rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground shadow-xs hover:bg-muted/50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>
              {{
                none: "All Dates",
                today: "Today",
                last7: "Last 7 Days",
                last30: "Last 30 Days",
                custom: "Custom Range",
              }[datePreset] || "All Dates"}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44">
            {[
              { value: "none", label: "All Dates" },
              { value: "today", label: "Today" },
              { value: "last7", label: "Last 7 Days" },
              { value: "last30", label: "Last 30 Days" },
              { value: "custom", label: "Custom Range" },
            ].map((opt) => (
              <DropdownMenuItem
                key={opt.value}
                onClick={() => handleDatePresetChange(opt.value)}
                className={cn(
                  "text-xs cursor-pointer",
                  datePreset === opt.value && "bg-muted font-semibold"
                )}
              >
                {opt.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {datePreset === "custom" && !searchActive && (
          <div className="flex flex-wrap items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 w-36 justify-start text-left text-xs font-normal"
                >
                  <CalendarIcon className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                  {customFrom
                    ? format(parse(customFrom, "yyyy-MM-dd", new Date()), "MMM dd, yyyy")
                    : "From date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={customFrom ? parse(customFrom, "yyyy-MM-dd", new Date()) : undefined}
                  onSelect={(d) => d && setCustomFrom(format(d, "yyyy-MM-dd"))}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <span className="text-xs text-muted-foreground">to</span>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 w-36 justify-start text-left text-xs font-normal"
                >
                  <CalendarIcon className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                  {customTo
                    ? format(parse(customTo, "yyyy-MM-dd", new Date()), "MMM dd, yyyy")
                    : "To date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={customTo ? parse(customTo, "yyyy-MM-dd", new Date()) : undefined}
                  onSelect={(d) => d && setCustomTo(format(d, "yyyy-MM-dd"))}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <Button size="sm" onClick={handleApplyCustomRange} className="h-9">
              Apply
            </Button>
          </div>
        )}

        {dateFilterActive && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setDatePreset("none");
              setPage(1);
            }}
            className="h-9 text-xs text-primary"
          >
            Clear date filter
          </Button>
        )}
      </div>

      {/* Summary Stats */}
      <StatCardGrid>
        <StatCard
          label="Total Orders"
          value={String(cards.totalOrders ?? countsByBucket.all ?? 0)}
          isLoading={summaryLoading}
        />
        <StatCard
          label="Pending"
          value={String(cards.pendingOrders ?? countsByBucket.new ?? 0)}
          isLoading={summaryLoading}
        />
        <StatCard
          label="Delivered"
          value={String(cards.deliveredOrders ?? countsByBucket.completed ?? 0)}
          isLoading={summaryLoading}
        />
        <StatCard
          label="Revenue"
          value={formatCurrency(cards.totalRevenueInr ?? cards.revenue ?? 0)}
          isLoading={summaryLoading}
        />
      </StatCardGrid>

      <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
        {/* Status Tabs */}
        <div className="flex w-full items-center justify-between gap-2 overflow-x-auto border-b border-border p-2">
          {ORDER_TAB_ORDER.map((label) => {
            const bucketKey = ORDER_TAB_LABEL_TO_BUCKET[label];
            const count = countsByBucket[bucketKey] ?? 0;
            const isActive = !dateFilterActive && activeTabLabel === label;
            return (
              <button
                key={label}
                type="button"
                disabled={dateFilterActive}
                onClick={() => {
                  setActiveTabLabel(label);
                  setPage(1);
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                  dateFilterActive && "opacity-50 cursor-not-allowed",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <span>{label}</span>
                {label !== "Cancelled" && (
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                      isActive
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search + Pagination */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2 flex-1 max-w-md">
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
                placeholder="Search by Order ID, AWB, name, phone..."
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

          {pagination && pagination.total > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages || 1} ({pagination.total} orders)
              </span>
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs"
                disabled={!pagination.hasPrevPage || listFetching}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs"
                disabled={!pagination.hasNextPage || listFetching}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </div>

        {/* Bulk Actions Bar */}
        {selectedOrderIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-foreground">
                {selectedOrderIds.length} selected
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger
                  disabled={bulkBusy}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium hover:bg-muted"
                >
                  Bulk actions
                  <ChevronDown className="h-3.5 w-3.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <DropdownMenuItem
                    disabled={!eligibleConfirmIds.length}
                    onClick={() => runBulkAction("confirm")}
                  >
                    Confirm pending ({eligibleConfirmIds.length})
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!eligibleCancelIds.length}
                    onClick={() => runBulkAction("cancel")}
                    className="text-destructive focus:text-destructive"
                  >
                    Cancel pending ({eligibleCancelIds.length})
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    disabled={!eligibleShipIds.length}
                    onClick={() => runBulkAction("ship")}
                  >
                    Bulk ship now ({eligibleShipIds.length})
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!eligibleSyncIds.length}
                    onClick={() => runBulkAction("sync")}
                  >
                    Refresh Shiprocket ({eligibleSyncIds.length})
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!eligiblePickupIds.length}
                    onClick={() => setBulkPickupOpen(true)}
                  >
                    Schedule pickup ({eligiblePickupIds.length})
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    disabled={!eligibleInvoiceIds.length}
                    onClick={() => runBulkAction("invoicesZip")}
                  >
                    Tax invoices ZIP ({eligibleInvoiceIds.length})
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!eligibleManifestIds.length}
                    onClick={() => runBulkAction("manifestsZip")}
                  >
                    Manifests ZIP ({eligibleManifestIds.length})
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!eligibleLabelIds.length}
                    onClick={() => setBulkLabelOpen(true)}
                  >
                    Shipping labels ZIP ({eligibleLabelIds.length})
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => setSelectedOrderIds([])}
            >
              Clear selection
            </Button>
          </div>
        )}

        {/* Content */}
        {listIsError ? (
          <ErrorState
            title="Failed to load orders"
            message={listError?.message || "Unable to fetch orders."}
            onRetry={refetchList}
          />
        ) : listLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No orders found for this view.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-muted/40 border-b border-border text-[11px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={
                        orders.length > 0 &&
                        selectedOrderIds.length === orders.length
                      }
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3">Courier &amp; Ops</th>
                  <th className="px-4 py-3 text-center">Action</th>
                  <th className="px-4 py-3 text-center">Items</th>
                  <th className="px-4 py-3 text-center">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {orders.map((order) => {
                  const srpid = formatSrpid(order);
                  const isShipmozo = order.shippingProvider === "shipmozo";
                  return (
                    <tr
                      key={order.orderId}
                      onClick={() =>
                        router.push(
                          `/admin/orders/${encodeURIComponent(String(order.orderId))}`
                        )
                      }
                      className={cn(
                        "cursor-pointer hover:bg-muted/30 transition-colors",
                        selectedOrderIds.includes(order.orderId) && "bg-primary/5"
                      )}
                    >
                      <td
                        className="px-4 py-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={selectedOrderIds.includes(order.orderId)}
                          onChange={() => toggleSelectOrder(order.orderId)}
                        />
                      </td>
                      <td className="px-4 py-3 font-medium text-foreground">
                        <div>{order.orderIdDisplay || order.orderId}</div>
                        <span
                          className={cn(
                            "inline-flex mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border",
                            isShipmozo
                              ? "bg-teal-50 text-teal-800 border-teal-200"
                              : "bg-indigo-50 text-indigo-700 border-indigo-200"
                          )}
                        >
                          {isShipmozo ? "Shipmozo" : "Shiprocket"}
                        </span>
                        {srpid && !isShipmozo && (
                          <p className="text-[10px] font-semibold text-indigo-700 mt-0.5">
                            {srpid}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {order.contactPhone || "—"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-foreground">
                        {formatCurrency(order.amountInr)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold text-foreground">
                          {order.fulfillmentLabel || order.orderStatus || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3 min-w-[10rem]">
                        <p className="font-medium text-foreground">
                          {order.courierOpsLine1 || "—"}
                        </p>
                        {order.courierOpsLine2 && (
                          <p className="text-[11px] text-muted-foreground">
                            {order.courierOpsLine2}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <AdminOrderRowActions order={order} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        {order.itemCount ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-center font-medium text-emerald-700">
                        {order.paymentLabel || order.paymentStatus || "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bulk Schedule Pickup Dialog */}
      <Dialog open={bulkPickupOpen} onOpenChange={setBulkPickupOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bulk Schedule Pickup</DialogTitle>
            <DialogDescription>
              Schedule pickup for {eligiblePickupIds.length} eligible order(s).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label className="text-xs">Pickup Date</Label>
            {allowedPickupDates.length > 0 ? (
              <select
                value={bulkPickupDate}
                onChange={(e) => setBulkPickupDate(e.target.value)}
                className="w-full h-9 rounded-md border border-border bg-background px-3 text-sm"
              >
                {allowedPickupDates.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            ) : (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                    {bulkPickupDate
                      ? format(parse(bulkPickupDate, "yyyy-MM-dd", new Date()), "PPP")
                      : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={
                      bulkPickupDate
                        ? parse(bulkPickupDate, "yyyy-MM-dd", new Date())
                        : undefined
                    }
                    onSelect={(d) => d && setBulkPickupDate(format(d, "yyyy-MM-dd"))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkPickupOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleBulkPickupSubmit} disabled={bulkBusy}>
              {bulkBusy ? "Scheduling..." : "Schedule Pickup"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Label Source Dialog */}
      <Dialog open={bulkLabelOpen} onOpenChange={setBulkLabelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bulk Shipping Labels (ZIP)</DialogTitle>
            <DialogDescription>
              Choose label format for {eligibleLabelIds.length} order(s).
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-2">
            <Button
              variant="outline"
              disabled={bulkBusy}
              onClick={() => handleBulkLabelsZip("custom")}
            >
              Custom Label
            </Button>
            <Button
              disabled={bulkBusy}
              onClick={() => handleBulkLabelsZip("shiprocket")}
            >
              Provider Label
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
