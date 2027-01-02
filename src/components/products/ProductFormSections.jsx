"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useCategories } from "@/hooks/useCategories";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ImageGalleryInput from "@/components/website-builder/ImageGalleryInput";

const CATEGORIES = [
  "Apparel",
  "Accessories",
  "Home & Living",
  "Electronics",
  "Footwear",
];

const GST_RATES = ["0%", "5%", "12%", "18%", "28%"];

export function SectionCard({ id, step, title, icon: Icon, children }) {
  return (
    <div
      id={id}
      className="rounded-lg border border-border bg-card p-5 space-y-4 shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)]"
    >
      <div className="flex items-center gap-2.5 pb-3 border-b border-border">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">
          {step}. {title}
        </h3>
      </div>
      {children}
    </div>
  );
}

export function GeneralSection({ form, setField }) {
  const { data: catRes } = useCategories();
  const backendCategories = catRes?.categories || catRes?.data || [];
  const selectedCategory =
    backendCategories.some((c) => c._id === form.category)
      ? form.category
      : backendCategories[0]?._id || form.category;
  const selectedCategoryName =
    backendCategories.find((c) => c._id === selectedCategory)?.name ||
    "Select category";
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="pf-name" className="text-xs font-medium">
            Product Title *
          </Label>
          <Input
            id="pf-name"
            value={form.name}
            onChange={(e) => setField("name", e.target.value)}
            placeholder="e.g. Classic Cotton Kurta Set"
            className="h-9 text-sm"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pf-sku" className="text-xs font-medium">
            Product Code *
          </Label>
          <Input
            id="pf-sku"
            value={form.sku}
            onChange={(e) => setField("sku", e.target.value)}
            placeholder="e.g. 9951-1"
            className="h-9 text-sm font-mono"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="pf-brand" className="text-xs font-medium">
            Brand
          </Label>
          <Input
            id="pf-brand"
            value={form.brand}
            onChange={(e) => setField("brand", e.target.value)}
            placeholder="e.g. Digital Showroom"
            className="h-9 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Category</Label>
          <Select
            value={selectedCategory}
            onValueChange={(val) => setField("category", val)}
          >
            <SelectTrigger className="w-full h-9 text-sm">
              <SelectValue>{selectedCategoryName}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {backendCategories.length > 0
                ? backendCategories.map((c) => (
                    <SelectItem key={c._id} value={c._id}>
                      {c.name}
                    </SelectItem>
                  ))
                : CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pf-subcat" className="text-xs font-medium">
            Subcategory
          </Label>
          <Input
            id="pf-subcat"
            value={form.subcategory}
            onChange={(e) => setField("subcategory", e.target.value)}
            placeholder="e.g. Ethnic Wear"
            className="h-9 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-center">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Status</Label>
          <Select
            value={form.status}
            onValueChange={(val) => setField("status", val)}
          >
            <SelectTrigger className="w-full h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="DRAFT">Draft</SelectItem>
              <SelectItem value="ARCHIVED">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border bg-page px-3 py-2.5 sm:mt-5">
          <div>
            <p className="text-xs font-medium text-foreground">Featured Product</p>
            <p className="text-[0.6875rem] text-muted-foreground">
              Highlight on storefront homepage
            </p>
          </div>
          <Switch
            checked={Boolean(form.isFeatured)}
            onCheckedChange={(v) => setField("isFeatured", v)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pf-desc" className="text-xs font-medium">
          Description
        </Label>
        <Textarea
          id="pf-desc"
          value={form.description}
          onChange={(e) => setField("description", e.target.value)}
          placeholder="Write product highlights, materials, and care instructions..."
          rows={3}
          className="text-sm"
        />
      </div>
    </div>
  );
}

export function PricingStockSection({ form, setField }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="space-y-1.5">
          <Label htmlFor="pf-price" className="text-xs font-medium">
            Selling Price (₹) *
          </Label>
          <Input
            id="pf-price"
            type="number"
            min="0"
            value={form.price}
            onChange={(e) => setField("price", e.target.value)}
            placeholder="1499"
            className="h-9 text-sm"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pf-mrp" className="text-xs font-medium">
            Original / MRP (₹)
          </Label>
          <Input
            id="pf-mrp"
            type="number"
            min="0"
            value={form.originalPrice}
            onChange={(e) => setField("originalPrice", e.target.value)}
            placeholder="1999"
            className="h-9 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pf-stock" className="text-xs font-medium">
            Stock Quantity *
          </Label>
          <Input
            id="pf-stock"
            type="number"
            min="0"
            value={form.stock}
            onChange={(e) => setField("stock", e.target.value)}
            placeholder="25"
            className="h-9 text-sm"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pf-low-stock" className="text-xs font-medium">
            Low Stock Alert
          </Label>
          <Input
            id="pf-low-stock"
            type="number"
            min="0"
            value={form.lowStockThreshold}
            onChange={(e) => setField("lowStockThreshold", e.target.value)}
            placeholder="5"
            className="h-9 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="pf-moq" className="text-xs font-medium">
            MOQ (Min Order Qty)
          </Label>
          <Input
            id="pf-moq"
            type="number"
            min="1"
            value={form.moq}
            onChange={(e) => setField("moq", e.target.value)}
            placeholder="1"
            className="h-9 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pf-hsn" className="text-xs font-medium">
            HSN Code
          </Label>
          <Input
            id="pf-hsn"
            value={form.hsnCode}
            onChange={(e) => setField("hsnCode", e.target.value)}
            placeholder="e.g. 6205"
            className="h-9 text-sm font-mono"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">GST / Tax Rate</Label>
          <Select
            value={form.gstRate || "12%"}
            onValueChange={(val) => setField("gstRate", val)}
          >
            <SelectTrigger className="w-full h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {GST_RATES.map((rate) => (
                <SelectItem key={rate} value={rate}>
                  {rate}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border bg-page px-3 py-2.5">
        <div>
          <p className="text-xs font-medium text-foreground">Track Inventory</p>
          <p className="text-[0.6875rem] text-muted-foreground">
            Automatically mark Out of Stock when quantity reaches 0
          </p>
        </div>
        <Switch
          checked={Boolean(form.trackInventory)}
          onCheckedChange={(v) => setField("trackInventory", v)}
        />
      </div>
    </div>
  );
}

export function LogisticsSection({ form, setField }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="space-y-1.5">
          <Label htmlFor="pf-weight" className="text-xs font-medium">
            Weight (kg)
          </Label>
          <Input
            id="pf-weight"
            type="number"
            step="0.01"
            min="0"
            value={form.weight}
            onChange={(e) => setField("weight", e.target.value)}
            placeholder="0.5"
            className="h-9 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pf-len" className="text-xs font-medium">
            Length (cm)
          </Label>
          <Input
            id="pf-len"
            type="number"
            min="0"
            value={form.length}
            onChange={(e) => setField("length", e.target.value)}
            placeholder="30"
            className="h-9 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pf-wid" className="text-xs font-medium">
            Width (cm)
          </Label>
          <Input
            id="pf-wid"
            type="number"
            min="0"
            value={form.width}
            onChange={(e) => setField("width", e.target.value)}
            placeholder="20"
            className="h-9 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pf-hgt" className="text-xs font-medium">
            Height (cm)
          </Label>
          <Input
            id="pf-hgt"
            type="number"
            min="0"
            value={form.height}
            onChange={(e) => setField("height", e.target.value)}
            placeholder="10"
            className="h-9 text-sm"
          />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-border bg-page px-3 py-2.5">
        <div>
          <p className="text-xs font-medium text-foreground">Fragile Item</p>
          <p className="text-[0.6875rem] text-muted-foreground">
            Requires special handling during courier dispatch
          </p>
        </div>
        <Switch
          checked={Boolean(form.isFragile)}
          onCheckedChange={(v) => setField("isFragile", v)}
        />
      </div>
    </div>
  );
}

export function SpecsSection({ specs, onChange }) {
  const addSpec = () => onChange([...specs, { name: "", value: "" }]);
  const updateSpec = (idx, key, val) =>
    onChange(specs.map((s, i) => (i === idx ? { ...s, [key]: val } : s)));
  const removeSpec = (idx) => onChange(specs.filter((_, i) => i !== idx));

  return (
    <div className="space-y-3">
      {specs.map((spec, idx) => (
        <div key={idx} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
          <Input
            value={spec.name}
            onChange={(e) => updateSpec(idx, "name", e.target.value)}
            placeholder="Attribute (e.g. Material)"
            className="h-9 text-sm"
          />
          <Input
            value={spec.value}
            onChange={(e) => updateSpec(idx, "value", e.target.value)}
            placeholder="Value (e.g. 100% Cotton)"
            className="h-9 text-sm"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => removeSpec(idx)}
            className="h-9 w-9 text-muted-foreground hover:text-destructive"
            aria-label="Remove specification"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addSpec}
          className="gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Specification
        </Button>
      </div>

      {specs.some((s) => s?.name?.trim() && s?.value?.trim()) && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {specs
            .filter((s) => s?.name?.trim() && s?.value?.trim())
            .map((s, idx) => (
              <span
                key={idx}
                className="inline-flex items-center rounded-md border border-border bg-muted/50 px-2 py-0.5 text-xs text-foreground"
              >
                <strong className="mr-1">{s.name}:</strong> {s.value}
              </span>
            ))}
        </div>
      )}
    </div>
  );
}

export function MediaSection({ images, onChange }) {
  return (
    <ImageGalleryInput
      images={images}
      onChange={onChange}
      label="Product Images (first image is primary)"
    />
  );
}

const QUICK_ATTR_KEYS = ["Color", "Size", "Weight", "Material", "Pack", "Style"];

export function VariantsSection({ variants, onChange }) {
  const [expandedMap, setExpandedMap] = useState({ 0: true });

  const toggleExpand = (idx) =>
    setExpandedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));

  const addVariant = () => {
    const nextIdx = variants.length;
    onChange([
      ...variants,
      {
        name: "",
        titleOverride: "",
        sku: "",
        price: "",
        basePrice: "",
        stock: "",
        moq: "1",
        isActive: true,
        weight: "0.5",
        length: "30",
        width: "20",
        height: "10",
        attributes: {},
      },
    ]);
    setExpandedMap((prev) => ({ ...prev, [nextIdx]: true }));
  };

  const updateVariant = (idx, key, val) =>
    onChange(variants.map((v, i) => (i === idx ? { ...v, [key]: val } : v)));

  const removeVariant = (idx) => onChange(variants.filter((_, i) => i !== idx));

  const getAttrEntries = (attrs) => {
    if (!attrs) return [];
    if (Array.isArray(attrs)) return attrs.map((a) => [a.key || "", a.value || ""]);
    if (typeof attrs === "object") return Object.entries(attrs);
    return [];
  };

  const setAttrEntry = (idx, key, val) => {
    const v = variants[idx];
    const next =
      v.attributes && typeof v.attributes === "object" && !Array.isArray(v.attributes)
        ? { ...v.attributes }
        : {};
    next[key] = val;
    updateVariant(idx, "attributes", next);
  };

  const renameAttrKey = (idx, oldKey, newKey) => {
    const v = variants[idx];
    const entries = getAttrEntries(v.attributes);
    const next = {};
    entries.forEach(([k, val]) => {
      next[k === oldKey ? newKey : k] = val;
    });
    updateVariant(idx, "attributes", next);
  };

  const removeAttrEntry = (idx, key) => {
    const v = variants[idx];
    const next =
      v.attributes && typeof v.attributes === "object" && !Array.isArray(v.attributes)
        ? { ...v.attributes }
        : {};
    delete next[key];
    updateVariant(idx, "attributes", next);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addVariant}
          className="gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          Add New Variant
        </Button>
      </div>

      {variants.map((variant, idx) => {
        const isExpanded = expandedMap[idx] ?? idx === 0;
        const attrEntries = getAttrEntries(variant.attributes);
        const salePrice =
          variant.price && typeof variant.price === "object"
            ? variant.price.sale ?? variant.price.base ?? 0
            : variant.price ?? variant.pricing?.salePrice ?? 0;
        const baseMrp =
          variant.price && typeof variant.price === "object"
            ? variant.price.base ?? ""
            : variant.basePrice ?? variant.pricing?.basePrice ?? "";
        const stockQty =
          variant.stock && typeof variant.stock === "object"
            ? variant.stock.quantity ?? variant.stock.available ?? 0
            : variant.stock ?? variant.inventory?.quantity ?? 0;
        const moqVal = variant.moq ?? "1";
        const weightVal = variant.weight ?? variant.shipping?.weight ?? "0.5";
        const lengthVal = variant.length ?? variant.shipping?.dimensions?.length ?? "30";
        const widthVal = variant.width ?? variant.shipping?.dimensions?.width ?? "20";
        const heightVal = variant.height ?? variant.shipping?.dimensions?.height ?? "10";

        return (
          <div
            key={idx}
            className="rounded-xl border border-border bg-background overflow-hidden"
          >
            {/* Variant Card Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-page border-b border-border">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold">
                  {idx + 1}
                </span>
                <span className="text-sm font-semibold">Variant {idx + 1}</span>
                {idx === 0 && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                    PRIMARY
                  </span>
                )}
                {variant.sku && (
                  <span className="rounded border border-border bg-background px-2 py-0.5 text-xs font-mono text-muted-foreground">
                    {variant.sku}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="text-muted-foreground">
                  Price: <strong className="text-foreground">₹{salePrice || 0}</strong>
                </span>
                <span className="text-muted-foreground">
                  Stock: <strong className="text-foreground">{stockQty || 0}</strong>
                </span>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={variant.isActive !== false}
                    onChange={(e) => updateVariant(idx, "isActive", e.target.checked)}
                    className="h-3.5 w-3.5 accent-primary"
                  />
                  <span>Active</span>
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleExpand(idx)}
                  className="h-7 px-2 text-xs"
                >
                  {isExpanded ? "Hide" : "Edit"}
                </Button>
                {variants.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeVariant(idx)}
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    aria-label="Remove variant"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>

            {/* Expanded Body */}
            {isExpanded && (
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Variant product code</Label>
                    <Input
                      value={variant.sku || ""}
                      onChange={(e) => updateVariant(idx, "sku", e.target.value)}
                      placeholder="e.g. 3949-1"
                      className="h-9 text-sm font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Variant Title Override (Optional)</Label>
                    <Input
                      value={variant.titleOverride ?? variant.name ?? ""}
                      onChange={(e) => {
                        updateVariant(idx, "titleOverride", e.target.value);
                        updateVariant(idx, "name", e.target.value);
                      }}
                      placeholder="Leave blank to use the product title"
                      className="h-9 text-sm"
                    />
                  </div>
                </div>

                {/* Variant Attributes & Options */}
                <div className="rounded-lg border border-border p-3 space-y-2.5 bg-page/50">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold">Variant Attributes &amp; Options</p>
                      <p className="text-[11px] text-muted-foreground">
                        Set the primary variant options here, for example Color: Green.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_ATTR_KEYS.map((k) => (
                        <Button
                          key={k}
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => setAttrEntry(idx, k, "")}
                        >
                          +{k}
                        </Button>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => {
                          const customKey = `Option ${attrEntries.length + 1}`;
                          setAttrEntry(idx, customKey, "");
                        }}
                      >
                        + Custom
                      </Button>
                    </div>
                  </div>

                  {attrEntries.length === 0 ? (
                    <p className="text-xs italic text-muted-foreground">
                      No options yet. Add the primary option here, for example +Color.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {attrEntries.map(([k, val], aIdx) => (
                        <div key={aIdx} className="grid grid-cols-[1fr_1.5fr_auto] gap-2 items-center">
                          <Input
                            value={k}
                            onChange={(e) => renameAttrKey(idx, k, e.target.value)}
                            placeholder="Option name (e.g. Color)"
                            className="h-8 text-xs font-medium"
                          />
                          <Input
                            value={String(val ?? "")}
                            onChange={(e) => setAttrEntry(idx, k, e.target.value)}
                            placeholder={`Enter ${k || "value"} (e.g. Green)`}
                            className="h-8 text-xs"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => removeAttrEntry(idx, k)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 px-2.5 text-xs gap-1"
                        onClick={() => setAttrEntry(idx, `Option ${attrEntries.length + 1}`, "")}
                      >
                        <Plus className="h-3 w-3" />
                        Add Option
                      </Button>
                    </div>
                  )}
                </div>

                {/* Pricing & Stock */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Sale Price (₹)</Label>
                    <Input
                      type="number"
                      min="0"
                      value={salePrice}
                      onChange={(e) => updateVariant(idx, "price", e.target.value)}
                      className="h-9 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Base MRP (₹)</Label>
                    <Input
                      type="number"
                      min="0"
                      value={baseMrp}
                      onChange={(e) => updateVariant(idx, "basePrice", e.target.value)}
                      className="h-9 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Stock Quantity</Label>
                    <Input
                      type="number"
                      min="0"
                      value={stockQty}
                      onChange={(e) => updateVariant(idx, "stock", e.target.value)}
                      className="h-9 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">MOQ Units</Label>
                    <Input
                      type="number"
                      min="1"
                      value={moqVal}
                      onChange={(e) => updateVariant(idx, "moq", e.target.value)}
                      className="h-9 text-sm"
                    />
                  </div>
                </div>

                {/* Variant Package Weight & Shipping Dimensions */}
                <div className="rounded-lg border border-border p-3 space-y-2 bg-page/50">
                  <p className="text-xs font-semibold">
                    Variant Package Weight &amp; Shipping Dimensions
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <Label className="text-[11px] uppercase text-muted-foreground">Weight (kg)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={weightVal}
                        onChange={(e) => updateVariant(idx, "weight", e.target.value)}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] uppercase text-muted-foreground">Length (cm)</Label>
                      <Input
                        type="number"
                        value={lengthVal}
                        onChange={(e) => updateVariant(idx, "length", e.target.value)}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] uppercase text-muted-foreground">Width (cm)</Label>
                      <Input
                        type="number"
                        value={widthVal}
                        onChange={(e) => updateVariant(idx, "width", e.target.value)}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] uppercase text-muted-foreground">Height (cm)</Label>
                      <Input
                        type="number"
                        value={heightVal}
                        onChange={(e) => updateVariant(idx, "height", e.target.value)}
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
