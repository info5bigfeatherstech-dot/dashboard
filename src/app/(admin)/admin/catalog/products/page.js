"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Archive,
  Calendar as CalendarIcon,
  ChevronDown,
  Download,
  FolderTree,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { format, parse } from "date-fns";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import ProductCell from "@/components/common/ProductCell";
import ErrorState from "@/components/common/ErrorState";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import ProductFormDialog from "@/components/products/ProductFormDialog";
import AddProductModal from "@/components/products/AddProductModal";
import ManageCategoriesModal from "@/components/products/ManageCategoriesModal";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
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
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories } from "@/hooks/useCategories";
import api from "@/services/api";
import {
  importAdminBulkWithUrls,
  importAdminBulkWithZip,
  previewAdminBulkCsv,
} from "@/services/products.service";
import {
  useAdminActiveProductsCount,
  useAdminArchivedProducts,
  useAdminLowStockProducts,
  useAdminProducts,
  useBulkHardDeleteAdminArchivedProducts,
  useBulkRestoreAdminArchivedProducts,
  useBulkUpdateAdminProductFlags,
  useBulkUpdateAdminProductStatus,
  useChangeAdminProductStatus,
  useCreateAdminProduct,
  useHardDeleteAdminArchivedProduct,
  useRestoreAdminArchivedProduct,
  useSoftDeleteAdminProduct,
  useToggleAdminProductFeatured,
  useUpdateAdminProduct,
} from "@/hooks/useProducts";
import { exportToCsv, formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

function getProductDisplayFields(p) {
  const v0 = Array.isArray(p?.variants) && p.variants.length > 0 ? p.variants[0] : null;
  const img =
    p?.images?.[0]?.url ||
    v0?.images?.[0]?.url ||
    (typeof p?.image === "string" ? p.image : "") ||
    "";
  const salePrice = Number(
    v0?.price?.sale ?? v0?.finalPrice ?? p?.minPrice ?? v0?.price?.base ?? 0
  );
  const basePrice = Number(v0?.price?.base ?? p?.maxPrice ?? salePrice);
  const stock = Number(
    v0?.inventory?.quantity ?? p?.totalStock ?? p?.stock ?? 0
  );
  const sku = v0?.productCode || v0?.sku || p?.sku || p?.slug || "—";
  const category =
    typeof p?.category === "object" && p.category !== null
      ? p.category.name || "General"
      : p?.category || "General";

  return {
    img,
    salePrice,
    basePrice,
    stock,
    sku,
    category,
    status: String(p?.status || "active").toLowerCase(),
  };
}

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState(() =>
    searchParams.get("view") === "archived" ? "archived" : "all"
  );

  useEffect(() => {
    const v = searchParams.get("view");
    if (v === "archived") {
      setViewMode("archived");
      setSelectedSlugs([]);
      setPage(1);
    } else {
      setViewMode((prev) => (prev === "archived" ? "all" : prev));
    }
  }, [searchParams]);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [datePreset, setDatePreset] = useState("none");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [appliedFrom, setAppliedFrom] = useState("");
  const [appliedTo, setAppliedTo] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedSlugs, setSelectedSlugs] = useState([]);
  const [bulkBusy, setBulkBusy] = useState(false);
  const limit = 15;

  const { data: categoriesRes } = useCategories();
  const categories = useMemo(
    () => categoriesRes?.categories || categoriesRes?.data || [],
    [categoriesRes]
  );

  const dateRangeParams = useMemo(() => {
    if (datePreset === "none") return {};
    if (datePreset === "today") {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      return { from: start.toISOString(), to: end.toISOString() };
    }
    if (datePreset === "last7") {
      const end = new Date();
      const start = new Date(end.getTime() - 7 * 86400000);
      return { from: start.toISOString(), to: end.toISOString() };
    }
    if (datePreset === "last30") {
      const end = new Date();
      const start = new Date(end.getTime() - 30 * 86400000);
      return { from: start.toISOString(), to: end.toISOString() };
    }
    if (datePreset === "custom" && appliedFrom && appliedTo) {
      const f = new Date(appliedFrom);
      f.setHours(0, 0, 0, 0);
      const t = new Date(appliedTo);
      t.setHours(23, 59, 59, 999);
      return { from: f.toISOString(), to: t.toISOString() };
    }
    return {};
  }, [datePreset, appliedFrom, appliedTo]);

  const {
    data: allRes,
    isLoading: allLoading,
    isFetching: allFetching,
    isError: allIsError,
    error: allError,
    refetch: refetchAll,
  } = useAdminProducts({
    page,
    limit,
    search,
    includeTagCounts: true,
    status: statusFilter,
    category: categoryFilter,
    ...dateRangeParams,
  });

  const {
    data: lowStockRes,
    isLoading: lowLoading,
    isFetching: lowFetching,
    isError: lowIsError,
    error: lowError,
    refetch: refetchLow,
  } = useAdminLowStockProducts({ page, limit: 20 }, true);

  const {
    data: archivedRes,
    isLoading: archivedLoading,
    isFetching: archivedFetching,
    isError: archivedIsError,
    error: archivedError,
    refetch: refetchArchived,
  } = useAdminArchivedProducts({ page, limit: 20 }, viewMode === "archived");

  const { data: activeRes, isLoading: activeLoading } =
    useAdminActiveProductsCount();

  const toggleFeatured = useToggleAdminProductFeatured();
  const changeStatus = useChangeAdminProductStatus();
  const bulkUpdateStatus = useBulkUpdateAdminProductStatus();
  const bulkUpdateFlags = useBulkUpdateAdminProductFlags();
  const softDelete = useSoftDeleteAdminProduct();
  const restoreArchived = useRestoreAdminArchivedProduct();
  const hardDeleteArchived = useHardDeleteAdminArchivedProduct();
  const bulkRestoreArchived = useBulkRestoreAdminArchivedProducts();
  const bulkHardDeleteArchived = useBulkHardDeleteAdminArchivedProducts();
  const createProduct = useCreateAdminProduct();
  const updateProduct = useUpdateAdminProduct();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  // Bulk Upload Dialog state
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [zipFile, setZipFile] = useState(null);
  const [imageMode, setImageMode] = useState("url"); // "url" | "zip"
  const [previewData, setPreviewData] = useState(null);
  const [bulkUploadBusy, setBulkUploadBusy] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const isLowStockView = viewMode === "low-stock";
  const isArchivedView = viewMode === "archived";
  const activeResList = isArchivedView
    ? archivedRes
    : isLowStockView
    ? lowStockRes
    : allRes;
  const products = useMemo(
    () => activeResList?.products || [],
    [activeResList]
  );

  const toggleSelectAll = () => {
    const slugs = products.map((p) => p.slug).filter(Boolean);
    if (slugs.length > 0 && selectedSlugs.length === slugs.length) {
      setSelectedSlugs([]);
    } else {
      setSelectedSlugs(slugs);
    }
  };

  const toggleSelectOne = (slug) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const runBulkAction = async (action) => {
    if (!selectedSlugs.length) return;
    if (
      action === "archive" &&
      !window.confirm(`Archive ${selectedSlugs.length} selected product(s)?`)
    ) {
      return;
    }
    setBulkBusy(true);
    try {
      if (action === "active" || action === "inactive" || action === "archived") {
        await bulkUpdateStatus.mutateAsync({
          slugs: selectedSlugs,
          status: action === "inactive" ? "draft" : action,
        });
      } else if (action === "on-sale:true" || action === "on-sale:false") {
        await bulkUpdateFlags.mutateAsync({
          slugs: selectedSlugs,
          flagType: "on-sale",
          value: action === "on-sale:true",
        });
      } else if (
        action === "today-arrival:true" ||
        action === "today-arrival:false"
      ) {
        await bulkUpdateFlags.mutateAsync({
          slugs: selectedSlugs,
          flagType: "today-arrival",
          value: action === "today-arrival:true",
        });
      } else {
        const selectedItems = products.filter((p) =>
          selectedSlugs.includes(p.slug)
        );
        await Promise.all(
          selectedItems.map((p) => {
            if (action === "archive") {
              return softDelete.mutateAsync(p.slug);
            }
            if (action === "feature") {
              return toggleFeatured.mutateAsync({
                slug: p.slug,
                isFeatured: false,
              });
            }
            if (action === "unfeature") {
              return toggleFeatured.mutateAsync({
                slug: p.slug,
                isFeatured: true,
              });
            }
            return Promise.resolve();
          })
        );
      }
      toast.success(`Updated ${selectedSlugs.length} product(s).`);
      setSelectedSlugs([]);
    } catch (err) {
      toast.error(err?.message || "Bulk action failed.");
    } finally {
      setBulkBusy(false);
    }
  };
  const totalProducts = Number(allRes?.totalProducts ?? allRes?.total ?? 0);
  const totalActive = Number(activeRes?.total ?? activeRes?.products?.length ?? 0);
  const totalLowStock = Number(
    lowStockRes?.total ?? lowStockRes?.count ?? 0
  );
  const todaysDealCount = Number(
    allRes?.todayArrivalCount ??
      allRes?.tagCounts?.["today-arrival"] ??
      products.filter((p) => Array.isArray(p?.tags) && p.tags.includes("today-arrival")).length
  );

  const totalPages = Number(activeResList?.totalPages ?? 1);
  const isLoading = isArchivedView
    ? archivedLoading
    : isLowStockView
    ? lowLoading
    : allLoading;
  const isFetching = isArchivedView
    ? archivedFetching
    : isLowStockView
    ? lowFetching
    : allFetching;
  const isError = isArchivedView
    ? archivedIsError
    : isLowStockView
    ? lowIsError
    : allIsError;
  const error = isArchivedView
    ? archivedError
    : isLowStockView
    ? lowError
    : allError;
  const refetch = isArchivedView
    ? refetchArchived
    : isLowStockView
    ? refetchLow
    : refetchAll;

  const openCreateSheet = () => {
    setEditingProduct(null);
    setSheetOpen(true);
  };

  const openEditSheet = (product) => {
    const d = getProductDisplayFields(product);
    const matchedCat = categories.find(
      (c) =>
        (c._id || c.id) === (product.category?._id || product.category?.id || product.category) ||
        String(c.name || "").toLowerCase() === String(d.category || "").toLowerCase()
    );
    const categoryId =
      matchedCat?._id ||
      matchedCat?.id ||
      (typeof product.category === "object"
        ? product.category?._id || product.category?.id
        : product.category) ||
      "";
    setEditingProduct({
      ...product,
      id: product.slug || product._id,
      sku: d.sku,
      category: categoryId,
      price: d.salePrice,
      originalPrice: d.basePrice,
      stock: d.stock,
      image: d.img,
      status: d.status.toUpperCase(),
    });
    setSheetOpen(true);
  };

  const handleSubmit = async (formPayload) => {
    if (!formPayload.name?.trim()) {
      toast.error("Product name is required.");
      return;
    }

    const fd = new FormData();
    fd.append("name", formPayload.name.trim());
    fd.append("title", formPayload.name.trim());
    if (formPayload.description) fd.append("description", formPayload.description);
    if (formPayload.brand) fd.append("brand", formPayload.brand);
    const rawCat = formPayload.category || "";
    const matchedCat = categories.find(
      (c) =>
        (c._id || c.id) === rawCat ||
        String(c.name || "").toLowerCase() === String(rawCat).toLowerCase()
    );
    const resolvedCategory =
      matchedCat?._id ||
      matchedCat?.id ||
      (/^[a-f\d]{24}$/i.test(String(rawCat)) ? rawCat : categories[0]?._id || "");
    if (resolvedCategory) fd.append("category", resolvedCategory);
    fd.append("isFeatured", String(Boolean(formPayload.isFeatured)));
    if (formPayload.hsnCode) fd.append("hsnCode", formPayload.hsnCode);
    if (formPayload.gstRate) fd.append("gstRate", String(formPayload.gstRate).replace("%", ""));
    fd.append("isFragile", String(Boolean(formPayload.isFragile)));

    const specs = Array.isArray(formPayload.specs)
      ? formPayload.specs
          .filter((s) => s?.name?.trim() && s?.value?.trim())
          .map((s) => ({ key: s.name.trim(), value: s.value.trim() }))
      : [];
    fd.append("attributes", JSON.stringify(specs));

    const rawVariants =
      Array.isArray(formPayload.variants) && formPayload.variants.length > 0
        ? formPayload.variants
        : [
            {
              name: "",
              sku: formPayload.sku,
              price: formPayload.price,
              basePrice: formPayload.originalPrice,
              stock: formPayload.stock,
              moq: formPayload.moq,
              weight: formPayload.weight,
              length: formPayload.length,
              width: formPayload.width,
              height: formPayload.height,
            },
          ];
    const apiVariants = rawVariants.map((v, idx) => {
      const rawVPrice =
        v.price && typeof v.price === "object" ? v.price.sale ?? v.price.base : v.price;
      const rawVBase =
        v.price && typeof v.price === "object" ? v.price.base : v.basePrice;
      // For primary variant (idx === 0), if top-level Pricing & Stock was edited, prefer non-zero top-level values when variant's own values are 0/empty
      const topSale = Number(formPayload.price || 0);
      const topBase = Number(formPayload.originalPrice || 0);
      const vSale = Number(rawVPrice || 0);
      const vBase = Number(rawVBase || 0);

      const saleVal = idx === 0 && topSale > 0 ? topSale : vSale || topSale;
      const baseVal = idx === 0 && topBase > 0 ? topBase : vBase || topBase || saleVal;
      const qtyVal =
        v.stock && typeof v.stock === "object"
          ? Number(v.stock.quantity ?? v.stock.available ?? formPayload.stock ?? 0)
          : Number(idx === 0 && formPayload.stock !== "" ? formPayload.stock : v.stock ?? formPayload.stock ?? 0);
      const attrObj =
        v.attributes && typeof v.attributes === "object" && !Array.isArray(v.attributes)
          ? v.attributes
          : {};
      const attrList = Object.entries(attrObj)
        .filter(([k, val]) => String(k).trim() && String(val ?? "").trim())
        .map(([k, val]) => ({ key: String(k).trim(), value: String(val).trim() }));

      return {
        ...(v._id ? { _id: v._id } : {}),
        originalCode: v.productCode || v.sku || "",
        productCode: String(
          v.sku || v.productCode || `${formPayload.sku || "1000"}-${idx + 1}`
        )
          .trim()
          .toUpperCase(),
        ...(v.titleOverride || v.name ? { title: String(v.titleOverride || v.name).trim() } : {}),
        price: {
          base: baseVal > 0 ? baseVal : saleVal > 0 ? saleVal : 1,
          sale: saleVal > 0 ? saleVal : null,
        },
        pricing: {
          basePrice: baseVal > 0 ? baseVal : saleVal > 0 ? saleVal : 1,
          salePrice: saleVal > 0 ? saleVal : 1,
        },
        inventory: {
          quantity: qtyVal,
          lowStockThreshold: Number(formPayload.lowStockThreshold || 5),
          trackInventory: formPayload.trackInventory !== false,
        },
        minimumOrderQuantity: Number(v.moq || formPayload.moq || 1),
        moq: Number(v.moq || formPayload.moq || 1),
        isActive: v.isActive !== false,
        attributes:
          attrList.length > 0
            ? attrList
            : v.name
            ? [{ key: "Variant", value: v.name }]
            : [],
        shipping: {
          weight: Number(v.weight ?? formPayload.weight ?? 0.5),
          dimensions: {
            length: Number(v.length ?? formPayload.length ?? 30),
            width: Number(v.width ?? formPayload.width ?? 20),
            height: Number(v.height ?? formPayload.height ?? 10),
          },
        },
      };
    });
    fd.append("variants", JSON.stringify(apiVariants));

    try {
      if (editingProduct?.slug) {
        const updatedRes = await updateProduct.mutateAsync({
          slug: editingProduct.slug,
          formData: fd,
        });
        const nextSlug =
          updatedRes?.product?.slug || updatedRes?.slug || editingProduct.slug;
        for (let idx = 0; idx < apiVariants.length; idx += 1) {
          const vp = apiVariants[idx];
          const targetCode = vp.originalCode || vp.productCode;
          if (!targetCode) continue;
          await updateProduct.mutateAsync({
            slug: nextSlug,
            formData: {
              productCode: targetCode,
              ...(vp.productCode !== targetCode
                ? { newProductCode: vp.productCode }
                : {}),
              price: vp.price,
              inventory: vp.inventory,
              minimumOrderQuantity: vp.minimumOrderQuantity,
              attributes: vp.attributes,
              isActive: vp.isActive,
            },
          });
        }
        toast.success(`Updated "${formPayload.name}".`);
      } else {
        await createProduct.mutateAsync(fd);
        toast.success(`Added "${formPayload.name}" to catalog.`);
      }
      setSheetOpen(false);
      setEditingProduct(null);
    } catch (err) {
      toast.error(err?.message || "Failed to save product.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?.slug) return;
    try {
      await softDelete.mutateAsync(deleteTarget.slug);
      toast.success(`Archived "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err?.message || "Failed to archive product.");
    }
  };

  return (
    <PageShell>
      <PageHeader
        title="Products"
        actions={[
          {
            label: "Export",
            icon: Download,
            variant: "outline",
            onClick: () => {
              const rows = products.map((p) => {
                const d = getProductDisplayFields(p);
                return {
                  name: p.name,
                  sku: d.sku,
                  category: d.category,
                  price: d.salePrice,
                  stock: d.stock,
                  status: d.status,
                };
              });
              exportToCsv("products.csv", rows, [
                { label: "Name", key: "name" },
                { label: "SKU", key: "sku" },
                { label: "Category", key: "category" },
                { label: "Price", key: "price" },
                { label: "Stock", key: "stock" },
                { label: "Status", key: "status" },
              ]);
              toast.success("Products exported.");
            },
          },
          {
            label: "Categories",
            icon: FolderTree,
            variant: "outline",
            onClick: () => setCategoriesOpen(true),
          },
          {
            label: "Bulk Upload",
            icon: Upload,
            variant: "outline",
            onClick: () => {
              setCsvFile(null);
              setZipFile(null);
              setPreviewData(null);
              setImportResult(null);
              setImageMode("url");
              setBulkUploadOpen(true);
            },
          },
          {
            label: "Add Product",
            icon: Plus,
            onClick: openCreateSheet,
          },
        ]}
      />

      <StatCardGrid>
        <StatCard
          label="Total Products"
          value={String(totalProducts)}
          isLoading={allLoading}
        />
        <StatCard
          label="Active"
          value={String(totalActive)}
          isLoading={activeLoading}
        />
        <StatCard
          label="Low Stock"
          value={String(totalLowStock)}
          isLoading={lowLoading}
        />
        <StatCard
          label="Today's Deal"
          value={String(todaysDealCount)}
          isLoading={allLoading}
        />
      </StatCardGrid>

      <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
        {/* View Tabs + Filters + Search */}
        <div className="flex flex-col gap-3 border-b border-border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setViewMode("all");
                  setPage(1);
                }}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  viewMode === "all"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                All Products
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode("low-stock");
                  setSelectedSlugs([]);
                  setPage(1);
                }}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  viewMode === "low-stock"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                Low Stock
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Date Filter Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium hover:bg-muted">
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
                <DropdownMenuContent align="end" className="w-40">
                  {[
                    { value: "none", label: "All Dates" },
                    { value: "today", label: "Today" },
                    { value: "last7", label: "Last 7 Days" },
                    { value: "last30", label: "Last 30 Days" },
                    { value: "custom", label: "Custom Range" },
                  ].map((opt) => (
                    <DropdownMenuItem
                      key={opt.value}
                      onClick={() => {
                        setDatePreset(opt.value);
                        setPage(1);
                      }}
                      className={cn(
                        "text-xs",
                        datePreset === opt.value && "bg-muted font-semibold"
                      )}
                    >
                      {opt.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Status Filter Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium capitalize hover:bg-muted">
                  <span>
                    {statusFilter === "all" ? "All Statuses" : statusFilter}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-36">
                  {[
                    { value: "all", label: "All Statuses" },
                    { value: "active", label: "Active" },
                    { value: "inactive", label: "Inactive" },
                    { value: "archived", label: "Archived" },
                  ].map((opt) => (
                    <DropdownMenuItem
                      key={opt.value}
                      onClick={() => {
                        setStatusFilter(opt.value);
                        setPage(1);
                      }}
                      className={cn(
                        "text-xs",
                        statusFilter === opt.value && "bg-muted font-semibold"
                      )}
                    >
                      {opt.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Categories Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium capitalize hover:bg-muted max-w-[11rem] truncate">
                  <span className="truncate">
                    {categoryFilter === "all"
                      ? "All Categories"
                      : categories.find(
                          (c) =>
                            (c.slug || c.name) === categoryFilter
                        )?.name || categoryFilter}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-48 max-h-72 overflow-y-auto"
                >
                  <DropdownMenuItem
                    onClick={() => {
                      setCategoryFilter("all");
                      setPage(1);
                    }}
                    className={cn(
                      "text-xs",
                      categoryFilter === "all" && "bg-muted font-semibold"
                    )}
                  >
                    All Categories
                  </DropdownMenuItem>
                  {categories.map((cat) => {
                    const val = cat.slug || cat.name;
                    return (
                      <DropdownMenuItem
                        key={cat._id || val}
                        onClick={() => {
                          setCategoryFilter(val);
                          setPage(1);
                        }}
                        className={cn(
                          "text-xs capitalize",
                          categoryFilter === val && "bg-muted font-semibold"
                        )}
                      >
                        {cat.name}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {datePreset === "custom" && (
            <div className="flex flex-wrap items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-36 justify-start text-left text-xs font-normal"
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
                    selected={
                      customFrom ? parse(customFrom, "yyyy-MM-dd", new Date()) : undefined
                    }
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
                    className="h-8 w-36 justify-start text-left text-xs font-normal"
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
                    selected={
                      customTo ? parse(customTo, "yyyy-MM-dd", new Date()) : undefined
                    }
                    onSelect={(d) => d && setCustomTo(format(d, "yyyy-MM-dd"))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <Button
                size="sm"
                className="h-8 text-xs"
                onClick={() => {
                  setAppliedFrom(customFrom);
                  setAppliedTo(customTo);
                }}
              >
                Apply
              </Button>
            </div>
          )}

          {!isLowStockView && (
            <div className="flex items-center gap-2 max-w-sm">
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
                  placeholder="Search products..."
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
          )}
        </div>

        {/* Bulk Actions Bar */}
        {selectedSlugs.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-foreground">
                {selectedSlugs.length} selected
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger
                  disabled={bulkBusy}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium hover:bg-muted"
                >
                  Bulk actions
                  <ChevronDown className="h-3.5 w-3.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  {isArchivedView ? (
                    <>
                      <DropdownMenuItem
                        onClick={async () => {
                          setBulkBusy(true);
                          try {
                            await bulkRestoreArchived.mutateAsync(selectedSlugs);
                            toast.success(`Restored ${selectedSlugs.length} product(s).`);
                            setSelectedSlugs([]);
                          } catch (err) {
                            toast.error(err?.message || "Bulk restore failed.");
                          } finally {
                            setBulkBusy(false);
                          }
                        }}
                      >
                        Restore Selected
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={async () => {
                          if (
                            !window.confirm(
                              `Permanently delete ${selectedSlugs.length} archived product(s)? This cannot be undone.`
                            )
                          ) {
                            return;
                          }
                          setBulkBusy(true);
                          try {
                            await bulkHardDeleteArchived.mutateAsync(selectedSlugs);
                            toast.success(
                              `Permanently deleted ${selectedSlugs.length} product(s).`
                            );
                            setSelectedSlugs([]);
                          } catch (err) {
                            toast.error(err?.message || "Bulk delete failed.");
                          } finally {
                            setBulkBusy(false);
                          }
                        }}
                        className="text-destructive focus:text-destructive"
                      >
                        Delete Permanently
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem onClick={() => runBulkAction("active")}>
                        Set Active
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => runBulkAction("inactive")}>
                        Set Inactive
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => runBulkAction("archived")}>
                        Set Archived
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => runBulkAction("on-sale:true")}>
                        Add to On Sale
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => runBulkAction("on-sale:false")}>
                        Remove from On Sale
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => runBulkAction("today-arrival:true")}>
                        Add to Today&apos;s Deal
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => runBulkAction("today-arrival:false")}>
                        Remove from Today&apos;s Deal
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => runBulkAction("feature")}>
                        Mark Featured
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => runBulkAction("unfeature")}>
                        Unmark Featured
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => runBulkAction("archive")}
                        className="text-destructive focus:text-destructive"
                      >
                        Archive Selected
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => setSelectedSlugs([])}
            >
              Clear selection
            </Button>
          </div>
        )}

        {/* Table */}
        {isError ? (
          <ErrorState
            title="Failed to load products"
            message={error?.message || "Unable to fetch products."}
            onRetry={refetch}
          />
        ) : isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No products found.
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
                        products.length > 0 &&
                        selectedSlugs.length === products.length
                      }
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-center">Featured</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {products.map((product) => {
                  const d = getProductDisplayFields(product);
                  return (
                    <tr
                      key={product._id || product.slug}
                      className={cn(
                        "hover:bg-muted/30 transition-colors",
                        selectedSlugs.includes(product.slug) && "bg-primary/5"
                      )}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedSlugs.includes(product.slug)}
                          onChange={() => toggleSelectOne(product.slug)}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <ProductCell
                          image={d.img}
                          title={product.name}
                          subtitle={`${d.category}${product.brand ? ` • ${product.brand}` : ""}`}
                        />
                      </td>
                      <td className="px-4 py-3 font-mono text-muted-foreground">
                        {d.sku}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-foreground">
                          {formatCurrency(d.salePrice)}
                        </span>
                        {d.basePrice > d.salePrice && (
                          <span className="ml-1.5 text-[11px] text-muted-foreground line-through">
                            {formatCurrency(d.basePrice)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "font-medium",
                            d.stock <= 5
                              ? "text-destructive"
                              : "text-foreground"
                          )}
                        >
                          {d.stock} units
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            toggleFeatured.mutate(
                              {
                                slug: product.slug,
                                isFeatured: Boolean(product.isFeatured),
                              },
                              {
                                onError: (err) =>
                                  toast.error(err?.message || "Update failed"),
                              }
                            )
                          }
                          className={cn(
                            "inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors",
                            product.isFeatured
                              ? "border-amber-300 bg-amber-50 text-amber-600"
                              : "border-border text-muted-foreground hover:bg-muted"
                          )}
                          title="Toggle featured"
                        >
                          <Star
                            className={cn(
                              "h-3.5 w-3.5",
                              product.isFeatured && "fill-current"
                            )}
                          />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <DropdownMenu>
                          <DropdownMenuTrigger className="inline-flex h-7 items-center rounded-md border border-border bg-background px-2.5 text-[11px] font-medium capitalize hover:bg-muted">
                            {d.status}
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start">
                            {["active", "draft", "archived"].map((st) => (
                              <DropdownMenuItem
                                key={st}
                                onClick={() =>
                                  changeStatus.mutate(
                                    { slug: product.slug, status: st },
                                    {
                                      onSuccess: () =>
                                        toast.success(`Status set to ${st}`),
                                      onError: (err) =>
                                        toast.error(
                                          err?.message || "Status update failed"
                                        ),
                                    }
                                  )
                                }
                                className="capitalize text-xs"
                              >
                                {st}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isArchivedView ? (
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 gap-1 text-xs"
                              onClick={() =>
                                restoreArchived.mutate(product.slug, {
                                  onSuccess: () =>
                                    toast.success(`Restored "${product.name}".`),
                                  onError: (err) =>
                                    toast.error(
                                      err?.message || "Failed to restore."
                                    ),
                                })
                              }
                            >
                              <RotateCcw className="h-3 w-3" />
                              Restore
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Permanently delete "${product.name}"? This cannot be undone.`
                                  )
                                ) {
                                  hardDeleteArchived.mutate(product.slug, {
                                    onSuccess: () =>
                                      toast.success(
                                        `Permanently deleted "${product.name}".`
                                      ),
                                    onError: (err) =>
                                      toast.error(
                                        err?.message || "Failed to delete."
                                      ),
                                  });
                                }
                              }}
                              aria-label={`Permanently delete ${product.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                              onClick={() => openEditSheet(product)}
                              aria-label={`Edit ${product.name}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => setDeleteTarget(product)}
                              aria-label={`Archive ${product.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs">
            <span className="text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs"
                disabled={page >= totalPages || isFetching}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      <AddProductModal
        key={`new-${sheetOpen && !editingProduct ? "open" : "closed"}`}
        open={sheetOpen && !editingProduct}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) setEditingProduct(null);
        }}
        categories={categories}
        isSubmitting={createProduct.isPending}
        onSubmitFormData={async (formData, publishStatus) => {
          try {
            await createProduct.mutateAsync(formData);
            toast.success(
              publishStatus === "active"
                ? "Product published to catalog!"
                : "Product saved as inactive!"
            );
            setSheetOpen(false);
            setEditingProduct(null);
          } catch (err) {
            toast.error(err?.message || "Failed to create product");
          }
        }}
      />

      <ProductFormDialog
        key={`${editingProduct?.id || "edit"}-${sheetOpen && editingProduct ? "open" : "closed"}`}
        open={sheetOpen && Boolean(editingProduct)}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) setEditingProduct(null);
        }}
        product={editingProduct}
        isSaving={updateProduct.isPending}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Archive Product"
        description={`Are you sure you want to archive "${deleteTarget?.name}"?`}
        confirmLabel="Archive"
        variant="destructive"
        isLoading={softDelete.isPending}
        onConfirm={handleConfirmDelete}
      />

      <ManageCategoriesModal
        open={categoriesOpen}
        onOpenChange={setCategoriesOpen}
      />

      {/* Bulk Upload Dialog */}
      <Dialog open={bulkUploadOpen} onOpenChange={setBulkUploadOpen}>
        <DialogContent
          className={cn(
            "max-h-[90vh] overflow-y-auto",
            previewData?.previewRows?.length > 0
              ? "sm:max-w-3xl"
              : "sm:max-w-lg"
          )}
        >
          <DialogHeader>
            <DialogTitle>Bulk Upload Products</DialogTitle>
            <DialogDescription>
              Upload a CSV or Excel file to preview and import products in bulk.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                1. Select CSV / Excel File *
              </Label>
              <Input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={(e) => {
                  setCsvFile(e.target.files?.[0] || null);
                  setPreviewData(null);
                  setImportResult(null);
                }}
                className="text-xs"
              />
            </div>

            {previewData && (
              <div className="rounded-md border border-border bg-muted/40 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-foreground">
                    Preview Summary
                  </p>
                  {previewData.invalidCount > 0 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-7 gap-1.5 text-[11px] text-destructive border-destructive/30 hover:bg-destructive/10"
                      onClick={async () => {
                        if (previewData.downloadUrl) {
                          try {
                            const blob = await api.get(previewData.downloadUrl, {
                              authContext: "admin",
                              responseType: "blob",
                            });
                            const finalBlob =
                              blob instanceof Blob
                                ? blob
                                : new Blob([blob], { type: "text/csv" });
                            const url = URL.createObjectURL(finalBlob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = "bulk-error-report.csv";
                            document.body.appendChild(a);
                            a.click();
                            a.remove();
                            setTimeout(() => URL.revokeObjectURL(url), 3000);
                            toast.success("Error report downloaded.");
                          } catch (err) {
                            toast.error(
                              err?.message || "Failed to download error report."
                            );
                          }
                          return;
                        }
                        const errorRows = [];
                        for (const p of previewData.errorItems || []) {
                          if (p.errors?.length) {
                            errorRows.push({
                              product: p.name || "—",
                              rowNumber: "—",
                              productCode: "—",
                              errors: p.errors.join("; "),
                            });
                          }
                          for (const v of p.variants || []) {
                            if (v.errors?.length) {
                              errorRows.push({
                                product: p.name || "—",
                                rowNumber: v.rowNumber ?? "—",
                                productCode: v.productCode || "—",
                                errors: v.errors.join("; "),
                              });
                            }
                          }
                        }
                        exportToCsv("bulk-preview-errors.csv", errorRows, [
                          { label: "Product", key: "product" },
                          { label: "Row", key: "rowNumber" },
                          { label: "Product Code", key: "productCode" },
                          { label: "Errors", key: "errors" },
                        ]);
                        toast.success("Error report downloaded.");
                      }}
                    >
                      <Download className="h-3 w-3" />
                      Download Error CSV
                    </Button>
                  )}
                </div>
                <p>
                  Total: <strong>{previewData.totalProducts}</strong> · Valid:{" "}
                  <strong className="text-emerald-700">
                    {previewData.validCount}
                  </strong>{" "}
                  · Invalid:{" "}
                  <strong className="text-destructive">
                    {previewData.invalidCount}
                  </strong>
                </p>
                {previewData.previewRows?.length > 0 && (
                  <div className="max-h-72 overflow-auto rounded-md border border-border bg-card">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-muted/50 border-b border-border text-[11px] uppercase text-muted-foreground sticky top-0">
                        <tr>
                          <th className="px-3 py-2">Product</th>
                          <th className="px-3 py-2">Category</th>
                          <th className="px-3 py-2 text-center">Variants</th>
                          <th className="px-3 py-2">Product Codes</th>
                          <th className="px-3 py-2 text-center">Qty</th>
                          <th className="px-3 py-2 text-center">Images</th>
                          <th className="px-3 py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {previewData.previewRows.map((row, idx) => (
                          <tr key={idx} className="hover:bg-muted/20">
                            <td className="px-3 py-2 font-medium text-foreground max-w-[12rem] truncate">
                              {row.name || "—"}
                            </td>
                            <td className="px-3 py-2 text-muted-foreground">
                              {row.category || "—"}
                            </td>
                            <td className="px-3 py-2 text-center">
                              {row.variantCount}
                            </td>
                            <td className="px-3 py-2 font-mono text-[11px] text-primary max-w-[10rem] truncate">
                              {row.productCodes.join(", ") || "—"}
                            </td>
                            <td className="px-3 py-2 text-center">
                              {row.totalQuantity}
                            </td>
                            <td className="px-3 py-2 text-center">
                              {row.imageCount > 0 ? row.imageCount : "—"}
                            </td>
                            <td className="px-3 py-2">
                              {row.hasErrors ? (
                                <span className="text-destructive font-medium">
                                  {row.errorSummary || "Validation error"}
                                </span>
                              ) : (
                                <span className="text-emerald-700 font-medium">
                                  Valid
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {previewData.importBlocked && (
                  <p className="text-destructive font-medium">
                    Fix invalid rows in your file before importing.
                  </p>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">2. Image Mode</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={imageMode === "url" ? "default" : "outline"}
                  onClick={() => setImageMode("url")}
                  className="text-xs"
                >
                  Image URLs in Sheet
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={imageMode === "zip" ? "default" : "outline"}
                  onClick={() => setImageMode("zip")}
                  className="text-xs"
                >
                  Images ZIP File
                </Button>
              </div>
            </div>

            {imageMode === "zip" && (
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">
                  Select Images ZIP *
                </Label>
                <Input
                  type="file"
                  accept=".zip"
                  onChange={(e) => setZipFile(e.target.files?.[0] || null)}
                  className="text-xs"
                />
              </div>
            )}

            {importResult && (
              <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-emerald-900">
                Import complete!{" "}
                {importResult.inserted != null && (
                  <span>
                    Inserted: <strong>{importResult.inserted}</strong>, Updated:{" "}
                    <strong>{importResult.updated ?? 0}</strong>
                  </span>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={!csvFile || bulkUploadBusy}
              onClick={async () => {
                if (!csvFile) return;
                setBulkUploadBusy(true);
                try {
                  const data = await previewAdminBulkCsv(csvFile);
                  const summary = data?.summary || {};
                  const rawProducts = data?.products || [];
                  const invalidCount =
                    summary.invalidProducts ??
                    rawProducts.filter((p) => p.hasErrors).length;
                  const validCount =
                    summary.validProducts ??
                    rawProducts.filter((p) => !p.hasErrors).length;
                  const errorItems = rawProducts
                    .filter(
                      (p) =>
                        p.hasErrors ||
                        (p.errors && p.errors.length > 0) ||
                        (p.variants || []).some((v) => v.errors?.length > 0)
                    )
                    .map((p) => ({
                      name: p.name,
                      errors: p.errors || p.productErrors || [],
                      variants: (p.variants || []).filter(
                        (v) => v.errors?.length > 0
                      ),
                    }));
                  const previewRows = rawProducts.map((p) => {
                    const pErrors = p.errors || p.productErrors || [];
                    const vErrors = (p.variants || []).flatMap((v) =>
                      (v.errors || []).map((e) => e)
                    );
                    const allErrs = [...pErrors, ...vErrors];
                    return {
                      name: p.name,
                      category: p.category,
                      variantCount: p.variantCount ?? p.variants?.length ?? 0,
                      productCodes: (p.variants || [])
                        .map((v) => v.productCode)
                        .filter(Boolean),
                      totalQuantity: p.totalQuantity ?? 0,
                      imageCount:
                        p.variants?.reduce(
                          (s, v) => s + (v.imageCount || 0),
                          0
                        ) ?? (p.hasImages ? 1 : 0),
                      hasErrors: Boolean(p.hasErrors || allErrs.length > 0),
                      errorSummary: allErrs.join(" · "),
                    };
                  });
                  setPreviewData({
                    totalProducts: summary.totalProducts ?? rawProducts.length,
                    validCount,
                    invalidCount,
                    importBlocked: Boolean(
                      summary.importBlocked ?? invalidCount > 0
                    ),
                    downloadUrl: data?.downloadUrl || null,
                    errorItems,
                    previewRows,
                  });
                  toast.success("CSV preview ready");
                } catch (err) {
                  toast.error(err?.message || "Preview failed.");
                } finally {
                  setBulkUploadBusy(false);
                }
              }}
            >
              Preview CSV
            </Button>
            <Button
              type="button"
              disabled={
                !csvFile ||
                !previewData ||
                bulkUploadBusy ||
                (imageMode === "zip" && !zipFile) ||
                previewData?.importBlocked
              }
              onClick={async () => {
                if (!csvFile) return;
                setBulkUploadBusy(true);
                try {
                  const res =
                    imageMode === "zip"
                      ? await importAdminBulkWithZip(csvFile, zipFile)
                      : await importAdminBulkWithUrls(csvFile);
                  setImportResult(res);
                  toast.success("Bulk import completed!");
                  refetchAll();
                } catch (err) {
                  toast.error(err?.message || "Bulk import failed.");
                } finally {
                  setBulkUploadBusy(false);
                }
              }}
            >
              {bulkUploadBusy ? "Uploading..." : "Start Import"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={null}>
      <ProductsPageContent />
    </Suspense>
  );
}
