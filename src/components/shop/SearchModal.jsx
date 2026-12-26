"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Clock,
  Loader2,
  Package,
  Search,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSearchProducts } from "@/hooks/useSearch";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";

const RECENT_SEARCHES_KEY = "digiventurex_recent_searches";

export default function SearchModal({ open, onOpenChange }) {
  const router = useRouter();
  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const primaryColor =
    !theme?.primaryColor || theme.primaryColor === "#2563EB"
      ? "#0B245B"
      : theme.primaryColor;

  const [input, setInput] = useState("");
  const [debounced, setDebounced] = useState("");
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        window.localStorage.getItem(RECENT_SEARCHES_KEY) || "[]"
      );
      if (Array.isArray(saved)) setRecent(saved);
    } catch {
      // ignore
    }
  }, [open]);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(input.trim()), 250);
    return () => clearTimeout(timer);
  }, [input]);

  const { data, isFetching } = useSearchProducts(debounced, 1, 8);
  const products = data?.products || [];
  const total = data?.total || 0;

  const saveRecent = (term) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recent.filter((r) => r !== clean)].slice(0, 5);
    setRecent(next);
    try {
      window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSelectProduct = (product) => {
    saveRecent(debounced || product.name);
    onOpenChange(false);
    router.push(`/product/${product.id}`);
  };

  const handleViewAll = (e) => {
    e?.preventDefault();
    if (!input.trim()) return;
    saveRecent(input.trim());
    onOpenChange(false);
    router.push(`/shop?q=${encodeURIComponent(input.trim())}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 gap-0 overflow-hidden bg-white">
        <DialogTitle className="sr-only">Search Products</DialogTitle>

        <form
          onSubmit={handleViewAll}
          className="flex items-center gap-3 border-b border-gray-200 px-4 py-3.5"
        >
          <Search className="h-5 w-5 text-gray-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search products, categories, SKUs..."
            className="flex-1 text-sm text-gray-900 placeholder:text-gray-400 outline-none bg-transparent"
          />
          {isFetching && (
            <Loader2 className="h-4 w-4 animate-spin text-gray-400 shrink-0" />
          )}
          {input && (
            <button
              type="button"
              onClick={() => {
                setInput("");
                setDebounced("");
              }}
              className="p-1 text-gray-400 hover:text-gray-700"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        <div className="max-h-[420px] overflow-y-auto p-4">
          {!debounced ? (
            <div className="space-y-4">
              {recent.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-gray-400">
                    Recent Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recent.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setInput(term)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
                      >
                        <Clock className="h-3 w-3 text-gray-400" />
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-gray-400">
                  Popular Categories
                </p>
                <div className="flex flex-wrap gap-2">
                  {["Apparel", "Electronics", "Home & Living", "Accessories", "Footwear"].map(
                    (cat) => (
                      <Link
                        key={cat}
                        href={`/shop?category=${encodeURIComponent(cat)}`}
                        onClick={() => onOpenChange(false)}
                        className="rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        {cat}
                      </Link>
                    )
                  )}
                </div>
              </div>
            </div>
          ) : products.length === 0 && !isFetching ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-medium text-gray-900">
                No products matched &quot;{debounced}&quot;
              </p>
              <p className="text-xs text-gray-500">
                Try searching for &quot;kurta&quot;, &quot;headphones&quot;, &quot;candle&quot;, or &quot;shoes&quot;.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {products.map((product, idx) => {
                const categoryLabel =
                  typeof product.category === "object"
                    ? product.category?.name || ""
                    : product.category || "";
                return (
                <button
                  key={product.id || product._id || idx}
                  type="button"
                  onClick={() => handleSelectProduct(product)}
                  className="flex w-full items-center gap-3.5 rounded-lg p-2.5 text-left hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-100 flex items-center justify-center">
                    {product.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {categoryLabel}
                      {product.subtitle ? ` • ${product.subtitle}` : ""}
                    </p>
                  </div>
                  <span
                    className="text-sm font-bold shrink-0"
                    style={{ color: primaryColor }}
                  >
                    ₹{Number(product.price || 0).toLocaleString("en-IN")}
                  </span>
                </button>
                );
              })}

              {total > products.length && (
                <button
                  type="button"
                  onClick={handleViewAll}
                  className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-gray-200 py-2.5 text-xs font-semibold hover:bg-gray-50 cursor-pointer"
                  style={{ color: primaryColor }}
                >
                  View all {total} results in Shop
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
