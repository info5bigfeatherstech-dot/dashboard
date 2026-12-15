"use client";

import { memo, useCallback, useState } from "react";
import {
  Package,
  Plus,
  FileText,
  IndianRupee,
  Truck,
  ListChecks,
  ImageIcon,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  SectionCard,
  GeneralSection,
  PricingStockSection,
  LogisticsSection,
  SpecsSection,
  MediaSection,
  VariantsSection,
} from "@/components/products/ProductFormSections";

function buildInitialState(product) {
  if (!product) {
    return {
      name: "",
      sku: "",
      brand: "",
      category: "Apparel",
      subcategory: "",
      status: "ACTIVE",
      isFeatured: false,
      description: "",
      price: "",
      originalPrice: "",
      stock: "",
      lowStockThreshold: "5",
      moq: "1",
      hsnCode: "",
      gstRate: "12%",
      trackInventory: true,
      weight: "",
      length: "",
      width: "",
      height: "",
      isFragile: false,
      specs: [],
      images: [],
      variants: [],
    };
  }

  const images = Array.isArray(product.gallery) && product.gallery.length > 0
    ? product.gallery
    : product.image
    ? [product.image]
    : [];

  return {
    name: product.name || "",
    sku: product.sku || "",
    brand: product.brand || "",
    category: product.category || "Apparel",
    subcategory: product.subcategory || product.subtitle || "",
    status: product.status === "OUT-OF-STOCK" ? "ACTIVE" : product.status || "ACTIVE",
    isFeatured: Boolean(product.isFeatured),
    description: product.description || "",
    price: String(product.price ?? ""),
    originalPrice: String(product.originalPrice ?? ""),
    stock: String(product.stock ?? ""),
    lowStockThreshold: String(product.lowStockThreshold ?? "5"),
    moq: String(product.moq ?? "1"),
    hsnCode: product.hsnCode || "",
    gstRate: product.gstRate || "12%",
    trackInventory: product.trackInventory ?? true,
    weight: String(product.weight ?? ""),
    length: String(product.length ?? ""),
    width: String(product.width ?? ""),
    height: String(product.height ?? ""),
    isFragile: Boolean(product.isFragile),
    specs: Array.isArray(product.specs) ? product.specs : [],
    images,
    variants: Array.isArray(product.variants) ? product.variants : [],
  };
}

const MemoGeneralSection = memo(GeneralSection);
const MemoPricingStockSection = memo(PricingStockSection);
const MemoLogisticsSection = memo(LogisticsSection);
const MemoSpecsSection = memo(SpecsSection);
const MemoMediaSection = memo(MediaSection);
const MemoVariantsSection = memo(VariantsSection);

function ProductFormInner({ product, onClose, onSubmit, isSaving }) {
  const isEdit = Boolean(product);
  const [form, setForm] = useState(() => buildInitialState(product));

  const setField = useCallback(
    (key, value) => setForm((prev) => ({ ...prev, [key]: value })),
    []
  );
  const setSpecs = useCallback((v) => setField("specs", v), [setField]);
  const setImages = useCallback((v) => setField("images", v), [setField]);
  const setVariants = useCallback((v) => setField("variants", v), [setField]);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      subtitle: form.subcategory || form.category,
      image: form.images[0] || "",
      gallery: form.images,
    });
  };

  const quickTabs = [
    { id: "pf-sec-general", label: "1. General" },
    { id: "pf-sec-pricing", label: "2. Pricing & Stock" },
    { id: "pf-sec-logistics", label: "3. Logistics" },
    { id: "pf-sec-specs", label: `4. Specs (${form.specs.length})` },
    { id: "pf-sec-media", label: `5. Media (${form.images.length})` },
    { id: "pf-sec-variants", label: `6. Variants (${form.variants.length})` },
  ];

  return (
    <>
      <DialogHeader className="px-6 py-4 border-b border-border shrink-0">
        <div className="flex items-center gap-3 pr-8">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            {isEdit ? <Package className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          </div>
          <div className="min-w-0">
            <DialogTitle className="truncate text-base sm:text-lg">
              {isEdit ? `Edit Product: ${product.name}` : "Add New Product"}
            </DialogTitle>
            <DialogDescription className="text-xs font-mono">
              {isEdit
                ? `SKU: ${product.sku} • ID: ${product.id}`
                : "Configure catalog details, pricing, logistics & media"}
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      {/* Quick Section Jump Tabs */}
      <div className="flex items-center gap-1.5 px-6 py-2.5 bg-page border-b border-border text-xs shrink-0 overflow-x-auto">
        {quickTabs.map((tab, idx) => (
          <div key={tab.id} className="flex items-center gap-1.5 shrink-0">
            {idx > 0 && <span className="text-border">•</span>}
            <button
              type="button"
              onClick={() => scrollToSection(tab.id)}
              className="px-2.5 py-1 rounded-md font-medium text-muted-foreground hover:text-primary hover:bg-background transition-colors"
            >
              {tab.label}
            </button>
          </div>
        ))}
      </div>

      {/* Scrollable Sections */}
      <form
        id="product-modal-form"
        onSubmit={handleSubmit}
        className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-5 bg-page/60"
      >
        <SectionCard id="pf-sec-general" step={1} title="General & Identity" icon={FileText}>
          <MemoGeneralSection form={form} setField={setField} />
        </SectionCard>

        <SectionCard id="pf-sec-pricing" step={2} title="Pricing & Stock" icon={IndianRupee}>
          <MemoPricingStockSection form={form} setField={setField} />
        </SectionCard>

        <SectionCard id="pf-sec-logistics" step={3} title="Logistics & Dimensions" icon={Truck}>
          <MemoLogisticsSection form={form} setField={setField} />
        </SectionCard>

        <SectionCard id="pf-sec-specs" step={4} title="Specifications & Attributes" icon={ListChecks}>
          <MemoSpecsSection specs={form.specs} onChange={setSpecs} />
        </SectionCard>

        <SectionCard id="pf-sec-media" step={5} title="Media & Images" icon={ImageIcon}>
          <MemoMediaSection images={form.images} onChange={setImages} />
        </SectionCard>

        <SectionCard id="pf-sec-variants" step={6} title="Product Variants" icon={Layers}>
          <MemoVariantsSection variants={form.variants} onChange={setVariants} />
        </SectionCard>
      </form>

      <DialogFooter className="px-6 py-4 border-t border-border bg-background shrink-0 flex-row justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" form="product-modal-form" disabled={isSaving}>
          {isSaving ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}
        </Button>
      </DialogFooter>
    </>
  );
}

export default function ProductFormDialog({
  open,
  onOpenChange,
  product,
  onSubmit,
  isSaving,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden">
        {open && (
          <ProductFormInner
            key={product?.id || "new"}
            product={product}
            onClose={() => onOpenChange(false)}
            onSubmit={onSubmit}
            isSaving={isSaving}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
