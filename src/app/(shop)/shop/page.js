"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, Search, SlidersHorizontal } from "lucide-react";
import { useInfiniteStorefrontProducts } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import ProductCard from "@/components/shop/ProductCard";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

function ShopCatalogContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const initialQuery = searchParams.get("q") || "";
  const maxPriceParam = Number(searchParams.get("maxPrice") || 0);

  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor =
    !theme?.primaryColor || theme.primaryColor === "#2563EB"
      ? "#0B245B"
      : theme.primaryColor;
  const radius = theme?.radius ?? 8;

  const [search, setSearch] = useState(initialQuery);
  const [debouncedSearch, setDebouncedSearch] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [priceRange, setPriceRange] = useState(
    maxPriceParam === 599 ? "under-599" : "all"
  );
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("featured");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(t);
  }, [search]);

  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteStorefrontProducts({
    limit: 20,
    category: selectedCategory,
    search: debouncedSearch,
    maxPrice: maxPriceParam,
    priceRange,
    inStockOnly,
    sortBy,
  });
  const { data: categoriesRes } = useCategories();

  const allProducts = useMemo(() => {
    const pages = data?.pages || [];
    const merged = pages.flatMap((p) => p?.products || p?.data || []);
    const seen = new Set();
    return merged.filter((p) => {
      const key = p?._id || p?.id || p?.slug;
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [data]);

  const totalCount =
    data?.pages?.[0]?.total ??
    data?.pages?.[0]?.pagination?.total ??
    allProducts.length;

  const categories = useMemo(() => {
    const apiCats = Array.isArray(categoriesRes?.categories)
      ? categoriesRes.categories.map((c) => ({
          label: c.name,
          value: c.slug || c.name,
        }))
      : [];
    if (apiCats.length > 0) {
      return [{ label: "All", value: "All" }, ...apiCats];
    }
    const unique = Array.from(new Set(allProducts.map((p) => p.category))).map(
      (c) => ({ label: c, value: c })
    );
    return [{ label: "All", value: "All" }, ...unique];
  }, [categoriesRes, allProducts]);

  const filteredProducts = useMemo(() => {
    let list = allProducts.filter((p) => p.status !== "DRAFT");

    if (maxPriceParam > 0) {
      list = list.filter((p) => p.price <= maxPriceParam);
    }

    if (priceRange === "under-299") {
      list = list.filter((p) => p.price <= 299);
    } else if (priceRange === "under-599") {
      list = list.filter((p) => p.price <= 599);
    } else if (priceRange === "under-999") {
      list = list.filter((p) => p.price <= 999);
    } else if (priceRange === "1000-plus") {
      list = list.filter((p) => p.price >= 1000);
    }

    if (inStockOnly) {
      list = list.filter(
        (p) => p.status !== "OUT-OF-STOCK" && Number(p.stock ?? 1) > 0
      );
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle?.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    }

    return list;
  }, [allProducts, search, sortBy, maxPriceParam, priceRange, inStockOnly]);

  const hasActiveFilters =
    selectedCategory.toLowerCase() !== "all" ||
    priceRange !== "all" ||
    inStockOnly ||
    Boolean(search.trim());

  const clearAllFilters = () => {
    setSelectedCategory("All");
    setPriceRange("all");
    setInStockOnly(false);
    setSearch("");
    setSortBy("featured");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            {maxPriceParam > 0 ? `Products Under ₹${maxPriceParam}` : "All Products"}
          </h1>
          <p className="text-sm text-gray-500">
            Showing {filteredProducts.length}
            {totalCount > filteredProducts.length ? ` of ${totalCount}` : ""}{" "}
            {filteredProducts.length === 1 ? "product" : "products"}
          </p>
        </div>
      </div>

      {/* Two-Column Layout: Left Filters + Right Product Grid */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Filter Sidebar */}
        <aside
          className="w-full lg:w-60 shrink-0 border border-gray-200 bg-white p-5 space-y-6 shadow-2xs lg:sticky lg:top-24"
          style={{ borderRadius: `${radius}px` }}
        >
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <span className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" style={{ color: primaryColor }} />
              Filters
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-[#FF6B00] hover:underline cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          {/* Sort By */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Sort By
            </p>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-9 w-full text-xs bg-white capitalize">
                <SelectValue placeholder="Sort by">
                  {sortBy === "price-asc"
                    ? "Price: Low to High"
                    : sortBy === "price-desc"
                    ? "Price: High to Low"
                    : "Featured"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Categories */}
          <div className="space-y-2.5 border-t border-gray-100 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Categories
            </p>
            <div className="thin-scrollbar flex flex-wrap lg:flex-col lg:flex-nowrap gap-1.5 max-h-72 overflow-y-auto overflow-x-hidden pr-1.5">
              {categories.map((cat) => {
                const active =
                  selectedCategory.toLowerCase() === cat.value.toLowerCase() ||
                  selectedCategory.toLowerCase() === cat.label.toLowerCase();
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setSelectedCategory(cat.value)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-left text-xs font-medium transition-colors cursor-pointer",
                      active
                        ? "text-white font-semibold"
                        : "text-gray-700 hover:bg-gray-100"
                    )}
                    style={
                      active ? { backgroundColor: primaryColor } : undefined
                    }
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-2.5 border-t border-gray-100 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Price Range
            </p>
            <div className="space-y-1.5">
              {[
                { id: "all", label: "All Prices" },
                { id: "under-299", label: "Under ₹299" },
                { id: "under-599", label: "Under ₹599" },
                { id: "under-999", label: "Under ₹999" },
                { id: "1000-plus", label: "₹1,000 & Above" },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className="flex items-center gap-2.5 text-xs text-gray-700 cursor-pointer py-0.5"
                >
                  <input
                    type="radio"
                    name="priceRange"
                    checked={priceRange === opt.id}
                    onChange={() => setPriceRange(opt.id)}
                    className="accent-[#0B245B] cursor-pointer"
                  />
                  <span
                    className={
                      priceRange === opt.id ? "font-semibold text-gray-900" : ""
                    }
                  >
                    {opt.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div className="space-y-2.5 border-t border-gray-100 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Availability
            </p>
            <label className="flex items-center gap-2.5 text-xs text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-gray-300 accent-[#0B245B] cursor-pointer"
              />
              <span>In Stock Only</span>
            </label>
          </div>
        </aside>

        {/* Right Product Grid */}
        <div className="flex-1 min-w-0 w-full">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-lg border border-gray-200 bg-gray-100"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 py-16 text-center space-y-2">
              <p className="text-sm font-medium text-gray-900">
                No products found
              </p>
              <p className="text-xs text-gray-500">
                Try clearing your search or selecting a different filter.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-2 inline-flex items-center px-4 py-2 text-xs font-semibold text-white rounded-md cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    primaryColor={primaryColor}
                    radius={radius}
                  />
                ))}
              </div>

              {hasNextPage && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    className="inline-flex items-center gap-2 px-7 py-3 text-sm font-semibold text-white shadow-xs hover:opacity-90 disabled:opacity-60 cursor-pointer transition-opacity"
                    style={{
                      backgroundColor: primaryColor,
                      borderRadius: `${radius}px`,
                    }}
                  >
                    {isFetchingNextPage ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading more...
                      </>
                    ) : (
                      "Load More Products"
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-gray-500">
          Loading catalog...
        </div>
      }
    >
      <ShopCatalogContent />
    </Suspense>
  );
}
