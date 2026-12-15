"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Download } from "lucide-react";
import { toast } from "sonner";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import TableToolbar from "@/components/common/TableToolbar";
import DataTable from "@/components/common/DataTable";
import Pagination from "@/components/common/Pagination";
import ProductCell from "@/components/common/ProductCell";
import StatusBadge from "@/components/common/StatusBadge";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTableState } from "@/hooks/useTableState";
import {
  useProducts,
  useProductStats,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
} from "@/hooks/useProducts";
import { formatCurrency, formatNumber, exportToCsv } from "@/lib/formatters";

const FILTER_OPTIONS = [
  {
    key: "category",
    label: "Category",
    options: [
      { label: "Apparel", value: "Apparel" },
      { label: "Accessories", value: "Accessories" },
      { label: "Home & Living", value: "Home & Living" },
      { label: "Electronics", value: "Electronics" },
      { label: "Footwear", value: "Footwear" },
    ],
  },
  {
    key: "status",
    label: "Status",
    options: [
      { label: "Active", value: "ACTIVE" },
      { label: "Out of Stock", value: "OUT-OF-STOCK" },
      { label: "Draft", value: "DRAFT" },
    ],
  },
];

const SORT_OPTIONS = [
  { label: "Name (A–Z)", value: "name_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Lowest Stock", value: "stock_asc" },
];

export default function ProductsPage() {
  const table = useTableState({ limit: 10 });
  const { data: listRes, isLoading, isError, error, refetch } = useProducts(
    table.queryParams
  );
  const { data: statsRes, isLoading: statsLoading } = useProductStats();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: "Apparel",
    price: "",
    stock: "",
    status: "ACTIVE",
  });

  const rows = listRes?.data ?? [];
  const meta = listRes?.meta ?? { total: 0, page: 1, limit: 10 };
  const stats = statsRes?.data ?? {};

  const openCreateSheet = () => {
    setEditingProduct(null);
    setForm({
      name: "",
      sku: "",
      category: "Apparel",
      price: "",
      stock: "",
      status: "ACTIVE",
    });
    setSheetOpen(true);
  };

  const openEditSheet = (row) => {
    setEditingProduct(row);
    setForm({
      name: row.name || "",
      sku: row.sku || "",
      category: row.category || "Apparel",
      price: String(row.price ?? ""),
      stock: String(row.stock ?? ""),
      status: row.status === "OUT-OF-STOCK" ? "ACTIVE" : row.status || "ACTIVE",
    });
    setSheetOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.sku.trim()) {
      toast.error("Product name and SKU are required.");
      return;
    }

    if (editingProduct) {
      updateProduct.mutate(
        { id: editingProduct.id, payload: form },
        {
          onSuccess: () => {
            toast.success(`Updated "${form.name}".`);
            setSheetOpen(false);
            setEditingProduct(null);
          },
        }
      );
      return;
    }

    createProduct.mutate(form, {
      onSuccess: () => {
        toast.success(`Added "${form.name}" to catalog.`);
        setSheetOpen(false);
      },
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteProduct.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success(`Deleted "${deleteTarget.name}".`);
        setDeleteTarget(null);
      },
    });
  };

  const columns = [
    {
      key: "product",
      header: "Product",
      width: "30%",
      render: (row) => (
        <ProductCell image={row.image} title={row.name} subtitle={row.subtitle} />
      ),
    },
    { key: "sku", header: "SKU", accessor: "sku" },
    { key: "category", header: "Category", accessor: "category" },
    {
      key: "price",
      header: "Price",
      render: (row) => (
        <span className="font-medium">{formatCurrency(row.price)}</span>
      ),
    },
    {
      key: "stock",
      header: "Stock",
      render: (row) => <span>{formatNumber(row.stock)} units</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={() => openEditSheet(row)}
            aria-label={`Edit ${row.name}`}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-danger"
            onClick={() => setDeleteTarget(row)}
            aria-label={`Delete ${row.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Products"
        actions={[
          {
            label: "Export",
            icon: Download,
            onClick: () => {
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
            label: "Add product",
            icon: Plus,
            variant: "default",
            onClick: openCreateSheet,
          },
        ]}
      />

      <StatCardGrid>
        <StatCard
          label="Total products"
          value={formatNumber(stats.totalProducts ?? 148)}
          tooltip="All products across active, draft, and out-of-stock states"
          isLoading={statsLoading}
        />
        <StatCard
          label="Active"
          value={formatNumber(stats.activeProducts ?? 124)}
          tooltip="Products currently visible and purchasable on storefront"
          isLoading={statsLoading}
        />
        <StatCard
          label="Out of stock"
          value={formatNumber(stats.outOfStock ?? 11)}
          tooltip="Products with 0 inventory remaining"
          isLoading={statsLoading}
        />
        <StatCard
          label="Draft"
          value={formatNumber(stats.draftProducts ?? 13)}
          tooltip="Unpublished products saved as drafts"
          isLoading={statsLoading}
        />
      </StatCardGrid>

      <div className="rounded-lg border border-border bg-card shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
        <TableToolbar
          search={table.search}
          onSearchChange={table.setSearch}
          searchPlaceholder="Search by name, SKU, or category..."
          filters={table.filters}
          filterOptions={FILTER_OPTIONS}
          onFilterChange={table.setFilter}
          onResetFilters={table.resetFilters}
          sort={table.sort}
          sortOptions={SORT_OPTIONS}
          onSortChange={table.setSort}
        />

        <DataTable
          columns={columns}
          data={rows}
          isLoading={isLoading}
          isError={isError}
          error={error}
          onRetry={refetch}
          renderMobileCard={(row) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <ProductCell image={row.image} title={row.name} subtitle={row.sku} />
                <StatusBadge status={row.status} />
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{row.category}</span>
                <span className="font-semibold text-foreground">
                  {formatCurrency(row.price)} • {row.stock} in stock
                </span>
              </div>
            </div>
          )}
        />

        <Pagination
          page={meta.page}
          limit={meta.limit}
          total={meta.total}
          onPageChange={table.setPage}
          onLimitChange={table.setLimit}
        />
      </div>

      {/* Add / Edit Product Dialog */}
      <Dialog
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) setEditingProduct(null);
        }}
      >
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Edit Product" : "Add Product"}
            </DialogTitle>
            <DialogDescription>
              {editingProduct
                ? "Update product details, pricing, and inventory."
                : "Create a new product in your store catalog."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label htmlFor="prod-name">Product name</Label>
              <Input
                id="prod-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Organic Cotton Shirt"
                className="h-10"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="prod-sku">SKU</Label>
              <Input
                id="prod-sku"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="e.g. SKU-SHRT-901"
                className="h-10"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(val) => setForm({ ...form, category: val })}
                >
                  <SelectTrigger className="w-full h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Apparel">Apparel</SelectItem>
                    <SelectItem value="Accessories">Accessories</SelectItem>
                    <SelectItem value="Home & Living">Home & Living</SelectItem>
                    <SelectItem value="Electronics">Electronics</SelectItem>
                    <SelectItem value="Footwear">Footwear</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(val) => setForm({ ...form, status: val })}
                >
                  <SelectTrigger className="w-full h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="DRAFT">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="prod-price">Price (₹)</Label>
                <Input
                  id="prod-price"
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="1499"
                  className="h-10"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prod-stock">Stock</Label>
                <Input
                  id="prod-stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  placeholder="25"
                  className="h-10"
                  required
                />
              </div>
            </div>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSheetOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createProduct.isPending || updateProduct.isPending}
              >
                {createProduct.isPending || updateProduct.isPending
                  ? "Saving..."
                  : editingProduct
                  ? "Save changes"
                  : "Save product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete product"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        isLoading={deleteProduct.isPending}
      />
    </PageShell>
  );
}
