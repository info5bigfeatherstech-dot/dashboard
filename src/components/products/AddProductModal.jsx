"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Layers,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STORAGE_CATALOG_KEY = "abb_catalog_attributes_dict";

const DEFAULT_CATALOG_ATTRIBUTES = [
  {
    id: "attr-color",
    name: "Color",
    type: "variant",
    suggestedValues: ["Red", "Blue", "Black", "White", "Navy", "Green", "Grey", "Beige", "Yellow", "Pink"],
  },
  {
    id: "attr-size",
    name: "Size",
    type: "variant",
    suggestedValues: ["XS", "S", "M", "L", "XL", "2XL", "3XL", "Free Size"],
  },
  {
    id: "attr-material",
    name: "Material",
    type: "variant",
    suggestedValues: ["Cotton", "Polyester", "Silk", "Linen", "Denim", "Wool", "Leather"],
  },
  {
    id: "attr-pack",
    name: "Pack",
    type: "variant",
    suggestedValues: ["Pack of 1", "Pack of 2", "Pack of 3", "Pack of 4", "Pack of 5", "Pack of 10"],
  },
  {
    id: "attr-style",
    name: "Style",
    type: "variant",
    suggestedValues: ["Regular Fit", "Slim Fit", "Oversized", "Relaxed", "Printed"],
  },
  {
    id: "spec-fit",
    name: "Fit",
    type: "spec",
    suggestedValues: ["Regular", "Slim", "Relaxed", "Loose", "Skinny"],
  },
  {
    id: "spec-care",
    name: "Care Instructions",
    type: "spec",
    suggestedValues: ["Machine Wash", "Hand Wash Only", "Dry Clean Only", "Do Not Bleach"],
  },
  {
    id: "spec-country",
    name: "Country of Origin",
    type: "spec",
    suggestedValues: ["India", "USA", "Germany", "Japan", "Vietnam", "China"],
  },
  {
    id: "spec-fabric",
    name: "Fabric",
    type: "spec",
    suggestedValues: ["100% Cotton", "Cotton Blend", "Pure Silk", "Linen", "Modal", "Rayon"],
  },
  {
    id: "spec-pattern",
    name: "Pattern",
    type: "spec",
    suggestedValues: ["Solid", "Striped", "Printed", "Checked", "Graphic", "Textured"],
  },
  {
    id: "spec-occasion",
    name: "Occasion",
    type: "spec",
    suggestedValues: ["Casual", "Formal", "Party", "Sports", "Ethnic", "Workwear"],
  },
  {
    id: "spec-gender",
    name: "Gender",
    type: "spec",
    suggestedValues: ["Men", "Women", "Unisex", "Kids", "Boys", "Girls"],
  },
  {
    id: "spec-warranty",
    name: "Warranty",
    type: "spec",
    suggestedValues: ["No Warranty", "6 Months", "1 Year", "2 Years", "Lifetime Limited"],
  },
];

export default function AddProductModal({
  open,
  onOpenChange,
  categories = [],
  onSubmitFormData,
  isSubmitting = false,
}) {
  const fileInputRefs = useRef({});

  // 1. Basic Parent Fields
  const [productName, setProductName] = useState("");
  const [productTitle, setProductTitle] = useState("");
  const [skuBase, setSkuBase] = useState(() => `ABB-${Math.floor(1000 + Math.random() * 9000)}`);
  const [brand, setBrand] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    () => categories[0]?._id || categories[0]?.id || ""
  );
  const [description, setDescription] = useState("");

  // 2. Default Price & Stock Seeds
  const [basePrice, setBasePrice] = useState(300);
  const [salePrice, setSalePrice] = useState(200);
  const [stock, setStock] = useState(20);
  const [moq, setMoq] = useState(10);
  const [lowStockAlert, setLowStockAlert] = useState(5);
  const [hsnCode, setHsnCode] = useState("1324");
  const [gstRate, setGstRate] = useState("3");
  const [trackInventory, setTrackInventory] = useState(true);

  // 3. Default Shipping
  const [weight, setWeight] = useState(0.5);
  const [length, setLength] = useState(30);
  const [width, setWidth] = useState(20);
  const [height, setHeight] = useState(10);

  // 4. Catalog Attribute Dictionary
  const [catalogDict, setCatalogDict] = useState(() => {
    try {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem(STORAGE_CATALOG_KEY);
        if (stored) return JSON.parse(stored);
      }
    } catch {
      // ignore
    }
    return DEFAULT_CATALOG_ATTRIBUTES;
  });

  const saveCatalogDict = (updated) => {
    setCatalogDict(updated);
    try {
      localStorage.setItem(STORAGE_CATALOG_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // 5. Active Variant Option Axes (Max 3)
  const [activeAxes, setActiveAxes] = useState([]);
  const [newAxisCustomName, setNewAxisCustomName] = useState("");
  const [newAxisValues, setNewAxisValues] = useState("");
  const [showAddAxisInline, setShowAddAxisInline] = useState(false);
  const [newTagInput, setNewTagInput] = useState({});

  // 6. Variants List & Default Product Images
  const [variants, setVariants] = useState([]);
  const [defaultImages, setDefaultImages] = useState([]);
  const defaultFileInputRef = useRef(null);

  // 7. Product-level Specs
  const [specs, setSpecs] = useState([]);
  const [customSpecKey, setCustomSpecKey] = useState("");
  const [showAddSpecInput, setShowAddSpecInput] = useState(false);

  useEffect(() => {
    if (!selectedCategoryId && categories.length > 0) {
      setSelectedCategoryId(categories[0]._id || categories[0].id || "");
    }
  }, [categories, selectedCategoryId]);

  const effectiveTitle = useMemo(
    () => productTitle.trim() || productName.trim() || "—",
    [productTitle, productName]
  );

  const selectedCategory = useMemo(
    () =>
      categories.find((c) => (c._id || c.id) === selectedCategoryId) ||
      categories[0] ||
      null,
    [categories, selectedCategoryId]
  );

  const availableVariantAxes = useMemo(
    () => catalogDict.filter((item) => item.type === "variant"),
    [catalogDict]
  );

  const availableSpecItems = useMemo(
    () => catalogDict.filter((item) => item.type === "spec"),
    [catalogDict]
  );

  const handleToggleAddAxis = (axisName) => {
    if (activeAxes.some((a) => a.name.toLowerCase() === axisName.toLowerCase())) {
      setActiveAxes(activeAxes.filter((a) => a.name.toLowerCase() !== axisName.toLowerCase()));
      return;
    }
    if (activeAxes.length >= 3) {
      toast.error("Maximum 3 active variant option axes allowed (e.g. Color, Size, Material)");
      return;
    }
    const catItem = catalogDict.find(
      (c) => c.name.toLowerCase() === axisName.toLowerCase() && c.type === "variant"
    );
    setActiveAxes([
      ...activeAxes,
      { id: `axis-${Date.now()}`, name: catItem?.name || axisName, selectedValues: [] },
    ]);
  };

  const handleCreateCustomAxis = () => {
    const name = newAxisCustomName.trim();
    if (!name) {
      toast.error("Axis name is required");
      return;
    }
    const values = newAxisValues
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const newItem = {
      id: `attr-custom-${Date.now()}`,
      name,
      type: "variant",
      suggestedValues: values,
    };
    saveCatalogDict([...catalogDict, newItem]);
    if (activeAxes.length < 3) {
      setActiveAxes([
        ...activeAxes,
        { id: `axis-${Date.now()}`, name, selectedValues: values },
      ]);
    }
    setNewAxisCustomName("");
    setNewAxisValues("");
    setShowAddAxisInline(false);
    toast.success(`Added "${name}" option axis`);
  };

  const handleToggleAxisValue = (axisId, val) => {
    setActiveAxes((prev) =>
      prev.map((a) => {
        if (a.id !== axisId) return a;
        const exists = a.selectedValues.includes(val);
        return {
          ...a,
          selectedValues: exists
            ? a.selectedValues.filter((v) => v !== val)
            : [...a.selectedValues, val],
        };
      })
    );
  };

  const handleAddCustomValueToAxis = (axisId) => {
    const raw = (newTagInput[axisId] || "").trim();
    if (!raw) return;
    setActiveAxes((prev) =>
      prev.map((a) => {
        if (a.id !== axisId) return a;
        if (a.selectedValues.includes(raw)) return a;
        return { ...a, selectedValues: [...a.selectedValues, raw] };
      })
    );
    setNewTagInput((prev) => ({ ...prev, [axisId]: "" }));
  };

  // --- CARTESIAN VARIANT GENERATION ---
  const handleGenerateVariants = () => {
    const topBasePrice = Number(basePrice);
    const topSalePrice = Number(salePrice);

    if (isNaN(topBasePrice) || topBasePrice <= 0) {
      toast.error("Default Base / MRP price must be greater than 0");
      return;
    }
    if (isNaN(topSalePrice) || topSalePrice <= 0) {
      toast.error("Default Sale Price must be greater than 0");
      return;
    }
    if (topSalePrice >= topBasePrice) {
      toast.error("Default Sale Price must be strictly less than Default MRP");
      return;
    }
    if (!weight || Number(weight) <= 0) {
      toast.error("Default Weight (kg) must be greater than 0");
      return;
    }
    if (
      !length ||
      !width ||
      !height ||
      Number(length) <= 0 ||
      Number(width) <= 0 ||
      Number(height) <= 0
    ) {
      toast.error("Default Length, Width, and Height (cm) must be greater than 0");
      return;
    }

    const cleanSkuBase = (skuBase.trim() || "PROD").toUpperCase();
    const finalTitle = productTitle.trim() || productName.trim() || "Product";
    const validAxes = activeAxes.filter((a) => a.selectedValues.length > 0);

    if (validAxes.length === 0) {
      setVariants([
        {
          id: `var-${Date.now()}-0`,
          sku: `${cleanSkuBase}-1`,
          titleOverride: "",
          description: description.trim(),
          attributes: [],
          basePrice: topBasePrice,
          salePrice: topSalePrice,
          stock: Number(stock) || 50,
          moq: Number(moq) || 1,
          isActive: true,
          lowStockAlert: Number(lowStockAlert) || 15,
          weight: Number(weight) || 0.5,
          length: Number(length) || 30,
          width: Number(width) || 20,
          height: Number(height) || 10,
          images: [],
          isExpanded: true,
        },
      ]);
      toast.success("Single SKU variant created with top defaults!");
      return;
    }

    const cartesian = (arrays) =>
      arrays.reduce(
        (acc, curr) => acc.flatMap((a) => curr.map((b) => [...a, b])),
        [[]]
      );

    const combinations = cartesian(validAxes.map((a) => a.selectedValues));
    if (combinations.length > 100) {
      toast.error(`Cannot generate ${combinations.length} variants! Maximum allowed is 100.`);
      return;
    }

    const newVariants = combinations.map((combo, idx) => {
      const attrPairs = validAxes.map((axis, aIdx) => ({
        id: `attr-${Date.now()}-${idx}-${aIdx}`,
        key: axis.name,
        value: combo[aIdx],
      }));
      const comboLabel = combo.join(" / ");
      return {
        id: `var-${Date.now()}-${idx}`,
        sku: `${cleanSkuBase}-${idx + 1}`,
        titleOverride: `${finalTitle} - ${comboLabel}`,
        description: description.trim(),
        attributes: attrPairs,
        basePrice: topBasePrice,
        salePrice: topSalePrice,
        stock: Number(stock) || 50,
        moq: Number(moq) || 1,
        isActive: true,
        lowStockAlert: Number(lowStockAlert) || 15,
        weight: Number(weight) || 0.5,
        length: Number(length) || 30,
        width: Number(width) || 20,
        height: Number(height) || 10,
        images: [],
        isExpanded: idx === 0,
      };
    });

    setVariants(newVariants);
    toast.success(`Generated ${newVariants.length} variant combinations!`);
  };

  const handleApplyTopDefaultsToAll = () => {
    if (variants.length === 0) {
      toast.error("No variants exist yet. Click Generate Variants first.");
      return;
    }
    const topBasePrice = Number(basePrice) || 599;
    const topSalePrice = Number(salePrice) || 299;
    const topStock = Number(stock) || 50;
    const topMoq = Number(moq) || 1;
    const topLowStock = Number(lowStockAlert) || 15;
    const topWeight = Number(weight) || 0.5;
    const topLength = Number(length) || 30;
    const topWidth = Number(width) || 20;
    const topHeight = Number(height) || 10;
    const topDesc = description.trim();

    setVariants((prev) =>
      prev.map((v) => ({
        ...v,
        basePrice: topBasePrice,
        salePrice: topSalePrice,
        stock: topStock,
        moq: topMoq,
        lowStockAlert: topLowStock,
        description: topDesc || v.description,
        weight: topWeight,
        length: topLength,
        width: topWidth,
        height: topHeight,
      }))
    );
    toast.success("Applied top defaults to all variants!");
  };

  const handleAddManualVariant = () => {
    const cleanSkuBase = (skuBase.trim() || "PROD").toUpperCase();
    setVariants((prev) => [
      ...prev,
      {
        id: `var-${Date.now()}-${prev.length}`,
        sku: `${cleanSkuBase}-${prev.length + 1}`,
        titleOverride: "",
        description: description.trim(),
        attributes: [],
        basePrice: Number(basePrice) || 300,
        salePrice: Number(salePrice) || 200,
        stock: Number(stock) || 20,
        moq: Number(moq) || 1,
        isActive: true,
        lowStockAlert: Number(lowStockAlert) || 5,
        weight: Number(weight) || 0.5,
        length: Number(length) || 30,
        width: Number(width) || 20,
        height: Number(height) || 10,
        images: [],
        isExpanded: true,
      },
    ]);
  };

  const updateVariant = (idx, patch) => {
    setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, ...patch } : v)));
  };

  const removeVariant = (idx) => {
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleVariantFiles = (vIdx, files) => {
    const list = Array.from(files || []);
    if (!list.length) return;
    const mapped = list.map((file, i) => ({
      id: `img-${Date.now()}-${i}`,
      url: URL.createObjectURL(file),
      file,
    }));
    setVariants((prev) =>
      prev.map((v, i) => (i === vIdx ? { ...v, images: [...v.images, ...mapped] } : v))
    );
  };

  const handleAddSpec = (keyName) => {
    const key = keyName.trim();
    if (!key) return;
    if (specs.some((s) => s.key.toLowerCase() === key.toLowerCase())) {
      toast.error(`Specification "${key}" is already added`);
      return;
    }
    setSpecs([...specs, { id: `spec-${Date.now()}`, key, value: "" }]);
  };

  const handleSaveProduct = async (publishStatus) => {
    if (!productName.trim()) {
      toast.error("Product Name is required");
      return;
    }
    if (!description.trim()) {
      toast.error("Product Description is required");
      return;
    }
    const categoryId = selectedCategory?._id || selectedCategory?.id || selectedCategoryId;
    if (!categoryId) {
      toast.error("Please select a Category");
      return;
    }

    const topBasePrice = Number(basePrice);
    const topSalePrice = Number(salePrice);
    if (isNaN(topBasePrice) || topBasePrice <= 0 || isNaN(topSalePrice) || topSalePrice <= 0) {
      toast.error("Base / MRP and Sale Price must be greater than 0");
      return;
    }
    if (topSalePrice >= topBasePrice) {
      toast.error("Sale Price must be strictly less than Base / MRP");
      return;
    }

    const cleanSkuBase = (skuBase.trim() || "PROD").toUpperCase();
    const finalTitle = productTitle.trim() || productName.trim();
    const finalDescription = description.trim();

    const baseVariantsList =
      variants.length > 0
        ? variants
        : [
            {
              id: `var-${Date.now()}-0`,
              sku: `${cleanSkuBase}-1`,
              titleOverride: "",
              description: finalDescription,
              attributes: [],
              basePrice: topBasePrice,
              salePrice: topSalePrice,
              stock: Number(stock) || 20,
              moq: Number(moq) || 1,
              isActive: true,
              lowStockAlert: Number(lowStockAlert) || 5,
              weight: Number(weight) || 0.5,
              length: Number(length) || 30,
              width: Number(width) || 20,
              height: Number(height) || 10,
              images: defaultImages,
            },
          ];

    const finalVariantsList = baseVariantsList.map((v, idx) =>
      idx === 0 && (!v.images || v.images.length === 0) && defaultImages.length > 0
        ? { ...v, images: defaultImages }
        : v
    );

    for (let i = 0; i < finalVariantsList.length; i++) {
      const v = finalVariantsList[i];
      if (!v.sku?.trim()) {
        toast.error(`Variant #${i + 1} SKU is required`);
        return;
      }
      if (!v.basePrice || !v.salePrice || Number(v.salePrice) >= Number(v.basePrice)) {
        toast.error(`Variant #${i + 1} Sale Price must be less than Base / MRP`);
        return;
      }
    }

    const rootShipping = {
      weight: Number(weight) || 0.5,
      dimensions: {
        length: Number(length) || 30,
        width: Number(width) || 20,
        height: Number(height) || 10,
      },
    };

    const attributesObj = {};
    specs.forEach((s) => {
      if (s.key.trim() && s.value.trim()) {
        attributesObj[s.key.trim()] = s.value.trim();
      }
    });

    const serializedVariants = finalVariantsList.map((v) => {
      const attrRecord = {};
      (v.attributes || []).forEach((a) => {
        if (a.key?.trim() && a.value?.trim()) {
          attrRecord[a.key.trim()] = a.value.trim();
        }
      });
      const vHasAllShipping = v.weight && v.length && v.width && v.height;
      return {
        productCode: v.sku.trim(),
        sku: v.sku.trim(),
        title: v.titleOverride?.trim() || undefined,
        description: v.description?.trim() || finalDescription,
        pricing: {
          basePrice: Number(v.basePrice),
          salePrice: Number(v.salePrice),
        },
        inventory: {
          quantity: Number(v.stock) || 0,
          lowStockThreshold: Number(v.lowStockAlert) || Number(lowStockAlert) || 15,
          trackInventory: Boolean(trackInventory),
        },
        moq: Number(v.moq) || 1,
        attributes: attrRecord,
        isActive: v.isActive !== false,
        channelVisibility: {
          ecomm: v.isActive !== false,
          b2b: true,
          pos: true,
        },
        shipping: vHasAllShipping
          ? {
              weight: Number(v.weight),
              dimensions: {
                length: Number(v.length),
                width: Number(v.width),
                height: Number(v.height),
              },
            }
          : undefined,
        images: (v.images || []).map((img) => ({ url: img.url })),
      };
    });

    const numericTaxRate = (() => {
      const match = String(gstRate).match(/(\d+(\.\d+)?)/);
      return match ? parseFloat(match[1]) : 0;
    })();

    const formData = new FormData();
    formData.append("name", productName.trim());
    formData.append("title", finalTitle);
    formData.append("description", finalDescription);
    formData.append("category", categoryId);
    formData.append("brand", brand.trim() || "Generic");
    formData.append("status", publishStatus);
    formData.append("shipping", JSON.stringify(rootShipping));
    formData.append("attributes", JSON.stringify(attributesObj));
    formData.append("variants", JSON.stringify(serializedVariants));
    formData.append("hsnCode", hsnCode.trim());
    formData.append("taxRate", String(numericTaxRate));
    formData.append("gstRate", String(numericTaxRate));
    formData.append("tax", String(numericTaxRate));
    formData.append("trackInventory", String(trackInventory));

    finalVariantsList.forEach((v, vIdx) => {
      (v.images || []).forEach((img) => {
        if (img.file) {
          formData.append(`variantImages_${vIdx}`, img.file);
        }
      });
    });

    await onSubmitFormData(formData, publishStatus);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-5xl w-[95vw] max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border sticky top-0 bg-background z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Plus className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>Add New Product</DialogTitle>
              <DialogDescription>
                Configure parent details, default pricing/shipping seeds, variant axes, and SKUs
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6">
          {/* 1. Basic Parent Fields */}
          <div className="rounded-lg border border-border p-4 space-y-4">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Package className="h-4 w-4 text-primary" />
              1. Basic Product Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Product Name *</Label>
                <Input
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="e.g. Classic Cotton Kurta"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Customer-Facing Title (optional)</Label>
                <Input
                  value={productTitle}
                  onChange={(e) => setProductTitle(e.target.value)}
                  placeholder="Defaults to Product Name"
                />
                <p className="text-[11px] text-muted-foreground">
                  Effective title: <span className="font-medium text-foreground">{effectiveTitle}</span>
                </p>
              </div>
              <div className="space-y-1.5">
                <Label>Base SKU / Product Code *</Label>
                <Input
                  value={skuBase}
                  onChange={(e) => setSkuBase(e.target.value)}
                  placeholder="e.g. ABB-1001"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Brand</Label>
                <Input
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Defaults to Generic"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Category *</Label>
                <Select value={selectedCategoryId} onValueChange={setSelectedCategoryId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category">
                      {selectedCategory?.name || "Select category"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => {
                      const cid = cat._id || cat.id;
                      return (
                        <SelectItem key={cid} value={cid}>
                          {cat.name}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Description *</Label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write product highlights, materials, and care instructions..."
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Product Images</Label>
                <div className="flex flex-wrap items-center gap-2">
                  {defaultImages.map((img) => (
                    <div
                      key={img.id}
                      className="relative h-16 w-16 rounded-md border border-border overflow-hidden"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.url} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setDefaultImages((prev) => prev.filter((x) => x.id !== img.id))
                        }
                        className="absolute top-0.5 right-0.5 rounded-full bg-black/70 text-white p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  <input
                    ref={defaultFileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      if (!files.length) return;
                      const mapped = files.map((file, i) => ({
                        id: `def-img-${Date.now()}-${i}`,
                        url: URL.createObjectURL(file),
                        file,
                      }));
                      setDefaultImages((prev) => [...prev, ...mapped]);
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => defaultFileInputRef.current?.click()}
                  >
                    <Upload className="h-3.5 w-3.5 mr-1.5" />
                    Upload Product Photos
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Default Price & Stock Seeds */}
          <div className="rounded-lg border border-border p-4 space-y-4">
            <h3 className="text-sm font-semibold">2. Default Price & Stock Seeds</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label>Base / MRP (₹) *</Label>
                <Input
                  type="number"
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Sale Price (₹) *</Label>
                <Input
                  type="number"
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Stock Qty *</Label>
                <Input
                  type="number"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>MOQ</Label>
                <Input
                  type="number"
                  value={moq}
                  onChange={(e) => setMoq(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Low Stock Alert</Label>
                <Input
                  type="number"
                  value={lowStockAlert}
                  onChange={(e) => setLowStockAlert(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>HSN Code</Label>
                <Input
                  value={hsnCode}
                  onChange={(e) => setHsnCode(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>GST / Tax Rate (%)</Label>
                <Input
                  value={gstRate}
                  onChange={(e) => setGstRate(e.target.value)}
                />
              </div>
              <div className="flex items-center justify-between rounded-md border border-border px-3 py-2 mt-5">
                <Label className="text-xs">Track Inventory</Label>
                <Switch checked={trackInventory} onCheckedChange={setTrackInventory} />
              </div>
            </div>
          </div>

          {/* 3. Default Shipping */}
          <div className="rounded-lg border border-border p-4 space-y-4">
            <h3 className="text-sm font-semibold">3. Default Shipping & Dimensions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label>Weight (kg) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Length (cm) *</Label>
                <Input
                  type="number"
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Width (cm) *</Label>
                <Input
                  type="number"
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Height (cm) *</Label>
                <Input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* 4. Variant Option Axes & Generation */}
          <div className="rounded-lg border border-border p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Layers className="h-4 w-4 text-primary" />
                4. Variant Option Axes (Max 3)
              </h3>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddAxisInline((v) => !v)}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Custom Axis
                </Button>
                <Button type="button" size="sm" onClick={handleGenerateVariants}>
                  <Sparkles className="h-3.5 w-3.5 mr-1" />
                  Generate Variants
                </Button>
                {variants.length > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleApplyTopDefaultsToAll}
                  >
                    <RefreshCw className="h-3.5 w-3.5 mr-1" />
                    Apply Defaults to All
                  </Button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {availableVariantAxes.map((axis) => {
                const active = activeAxes.some(
                  (a) => a.name.toLowerCase() === axis.name.toLowerCase()
                );
                return (
                  <Button
                    key={axis.id}
                    type="button"
                    size="sm"
                    variant={active ? "default" : "outline"}
                    onClick={() => handleToggleAddAxis(axis.name)}
                  >
                    {active && <Check className="h-3.5 w-3.5 mr-1" />}
                    {axis.name}
                  </Button>
                );
              })}
            </div>

            {showAddAxisInline && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 rounded-md bg-muted/40 border border-border">
                <Input
                  placeholder="Axis name (e.g. Finish)"
                  value={newAxisCustomName}
                  onChange={(e) => setNewAxisCustomName(e.target.value)}
                />
                <Input
                  placeholder="Values comma-separated (e.g. Matte, Glossy)"
                  value={newAxisValues}
                  onChange={(e) => setNewAxisValues(e.target.value)}
                />
                <Button type="button" onClick={handleCreateCustomAxis}>
                  Add Axis
                </Button>
              </div>
            )}

            {activeAxes.map((axis) => {
              const dictItem = availableVariantAxes.find(
                (d) => d.name.toLowerCase() === axis.name.toLowerCase()
              );
              const suggestions = Array.from(
                new Set([...(dictItem?.suggestedValues || []), ...axis.selectedValues])
              );
              return (
                <div key={axis.id} className="rounded-md border border-border p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide">
                      {axis.name} ({axis.selectedValues.length} selected)
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleAddAxis(axis.name)}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestions.map((val) => {
                      const selected = axis.selectedValues.includes(val);
                      return (
                        <Badge
                          key={val}
                          variant={selected ? "default" : "outline"}
                          className="cursor-pointer"
                          onClick={() => handleToggleAxisValue(axis.id, val)}
                        >
                          {val}
                        </Badge>
                      );
                    })}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Input
                      className="h-8 text-xs"
                      placeholder={`Add custom ${axis.name} value...`}
                      value={newTagInput[axis.id] || ""}
                      onChange={(e) =>
                        setNewTagInput((prev) => ({ ...prev, [axis.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCustomValueToAxis(axis.id);
                        }
                      }}
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8"
                      onClick={() => handleAddCustomValueToAxis(axis.id)}
                    >
                      Add
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 5. Variants List */}
          <div className="rounded-lg border border-border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                5. Variants ({variants.length})
              </h3>
              <Button type="button" variant="outline" size="sm" onClick={handleAddManualVariant}>
                <Plus className="h-3.5 w-3.5 mr-1" />
                Add Manual Variant
              </Button>
            </div>

            {variants.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No variants generated yet. Click &quot;Generate Variants&quot; above (or leave empty to auto-create 1 default variant on save).
              </p>
            ) : (
              <div className="space-y-3">
                {variants.map((v, vIdx) => (
                  <div key={v.id} className="rounded-md border border-border p-3 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-semibold truncate">
                          #{vIdx + 1} · {v.sku}
                        </span>
                        {(v.attributes || []).map((a) => (
                          <Badge key={a.id} variant="secondary" className="text-[11px]">
                            {a.key}: {a.value}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={v.isActive}
                          onCheckedChange={(checked) => updateVariant(vIdx, { isActive: checked })}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => updateVariant(vIdx, { isExpanded: !v.isExpanded })}
                        >
                          {v.isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeVariant(vIdx)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>

                    {v.isExpanded && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-border">
                        <div className="space-y-1">
                          <Label className="text-xs">SKU *</Label>
                          <Input
                            className="h-8 text-xs"
                            value={v.sku}
                            onChange={(e) => updateVariant(vIdx, { sku: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1 sm:col-span-3">
                          <Label className="text-xs">Title Override</Label>
                          <Input
                            className="h-8 text-xs"
                            value={v.titleOverride}
                            onChange={(e) => updateVariant(vIdx, { titleOverride: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Base / MRP (₹)</Label>
                          <Input
                            type="number"
                            className="h-8 text-xs"
                            value={v.basePrice}
                            onChange={(e) => updateVariant(vIdx, { basePrice: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Sale Price (₹)</Label>
                          <Input
                            type="number"
                            className="h-8 text-xs"
                            value={v.salePrice}
                            onChange={(e) => updateVariant(vIdx, { salePrice: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Stock</Label>
                          <Input
                            type="number"
                            className="h-8 text-xs"
                            value={v.stock}
                            onChange={(e) => updateVariant(vIdx, { stock: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">MOQ</Label>
                          <Input
                            type="number"
                            className="h-8 text-xs"
                            value={v.moq}
                            onChange={(e) => updateVariant(vIdx, { moq: e.target.value })}
                          />
                        </div>
                        <div className="sm:col-span-4 space-y-1.5">
                          <Label className="text-xs">Variant Images</Label>
                          <div className="flex flex-wrap items-center gap-2">
                            {v.images.map((img) => (
                              <div key={img.id} className="relative h-14 w-14 rounded border border-border overflow-hidden">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={img.url} alt="" className="h-full w-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateVariant(vIdx, {
                                      images: v.images.filter((x) => x.id !== img.id),
                                    })
                                  }
                                  className="absolute top-0.5 right-0.5 rounded-full bg-black/70 text-white p-0.5"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            ))}
                            <input
                              ref={(el) => {
                                fileInputRefs.current[vIdx] = el;
                              }}
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={(e) => handleVariantFiles(vIdx, e.target.files)}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => fileInputRefs.current[vIdx]?.click()}
                            >
                              <Upload className="h-3.5 w-3.5 mr-1" />
                              Upload Photos
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 6. Product-level Specifications */}
          <div className="rounded-lg border border-border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">6. Specifications (Shared)</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAddSpecInput((v) => !v)}
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Custom Spec
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {availableSpecItems.map((spec) => (
                <Button
                  key={spec.id}
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={() => handleAddSpec(spec.name)}
                >
                  + {spec.name}
                </Button>
              ))}
            </div>
            {showAddSpecInput && (
              <div className="flex gap-2">
                <Input
                  className="h-8 text-xs"
                  placeholder="Custom spec name..."
                  value={customSpecKey}
                  onChange={(e) => setCustomSpecKey(e.target.value)}
                />
                <Button
                  type="button"
                  size="sm"
                  className="h-8"
                  onClick={() => {
                    handleAddSpec(customSpecKey);
                    setCustomSpecKey("");
                    setShowAddSpecInput(false);
                  }}
                >
                  Add
                </Button>
              </div>
            )}
            {specs.map((s) => (
              <div key={s.id} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                <Input
                  className="h-8 text-xs"
                  value={s.key}
                  onChange={(e) =>
                    setSpecs((prev) =>
                      prev.map((x) => (x.id === s.id ? { ...x, key: e.target.value } : x))
                    )
                  }
                />
                <Input
                  className="h-8 text-xs sm:col-span-2"
                  placeholder={`Enter ${s.key}...`}
                  value={s.value}
                  onChange={(e) =>
                    setSpecs((prev) =>
                      prev.map((x) => (x.id === s.id ? { ...x, value: e.target.value } : x))
                    )
                  }
                />
              </div>
            ))}
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-border sticky bottom-0 bg-background z-10">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant="outline"
            onClick={() => handleSaveProduct("inactive")}
            disabled={isSubmitting}
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
            Save as Inactive
          </Button>
          <Button onClick={() => handleSaveProduct("active")} disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
            Publish Product
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
