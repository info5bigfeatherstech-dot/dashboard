"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Download } from "lucide-react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatCardGrid } from "@/components/common/StatCard";
import TableToolbar from "@/components/common/TableToolbar";
import DataTable from "@/components/common/DataTable";
import Pagination from "@/components/common/Pagination";
import ProductCell from "@/components/common/ProductCell";
import StatusBadge from "@/components/common/StatusBadge";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import ProductFormDialog from "@/components/products/ProductFormDialog";
import { Button } from "@/components/ui/button";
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

  const rows = listRes?.data ?? [];
  const meta = listRes?.meta ?? { total: 0, page: 1, limit: 10 };
  const stats = statsRes?.data ?? {};

  const openCreateSheet = () => {
    setEditingProduct(null);
    setSheetOpen(true);
  };

  const openEditSheet = (row) => {
    setEditingProduct(row);
    setSheetOpen(true);
  };

  const handleSubmit = (formPayload) => {
    if (!formPayload.name.trim() || !formPayload.sku.trim()) {
      toast.error("Product name and SKU are required.");
      return;
    }

    if (editingProduct) {
      updateProduct.mutate(
        { id: editingProduct.id, payload: formPayload },
        {
          onSuccess: () => {
            toast.success(`Updated "${formPayload.name}".`);
            setSheetOpen(false);
            setEditingProduct(null);
          },
        }
      );
      return;
    }

    createProduct.mutate(formPayload, {
      onSuccess: () => {
        toast.success(`Added "${formPayload.name}" to catalog.`);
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

      <div className="rounded-lg border border-border bg-card shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)] overflow-hidden">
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

      <ProductFormDialog
        open={sheetOpen}
        onOpenChange={(open) => {
          setSheetOpen(open);
          if (!open) setEditingProduct(null);
        }}
        product={editingProduct}
        onSubmit={handleSubmit}
        isSaving={createProduct.isPending || updateProduct.isPending}
      />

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
