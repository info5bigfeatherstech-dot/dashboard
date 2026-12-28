"use client";

import { useMemo, useState } from "react";
import {
  Calculator,
  Eraser,
  Globe,
  MessageCircle,
  Package,
  QrCode,
  Scale,
  Search,
  Store,
  TextCursorInput,
  X,
} from "lucide-react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import { Input } from "@/components/ui/input";

const LATEST_RELEASES = [
  {
    title: "Trademark Registration",
    badgeText: "TM",
    bg: "bg-indigo-950",
  },
  {
    title: "GST Registration",
    badgeText: "GST",
    bg: "bg-blue-900",
  },
  {
    title: "Brand Name Generator",
    badgeText: "BIZ",
    bg: "bg-blue-500",
  },
  {
    title: "Shipmozo",
    icon: Package,
    bg: "bg-indigo-950",
  },
];

const CATEGORIES = [
  {
    name: "Marketing & Branding",
    tools: [
      { title: "Talk to Lawyer", icon: Scale },
      { title: "Website QR Code", icon: QrCode, color: "text-blue-500" },
      {
        title: "WhatsApp Business",
        icon: MessageCircle,
        color: "text-emerald-600",
      },
      { title: "Shipmozo", icon: Package, color: "text-blue-900" },
      {
        title: "Brand Name Generator",
        icon: TextCursorInput,
        color: "text-blue-400",
      },
      {
        title: "Background Remover",
        icon: Eraser,
        color: "text-amber-600",
      },
    ],
  },
  {
    name: "Finance",
    tools: [
      { title: "GST Registration", badgeText: "Register" },
      { title: "GST Number Search", badgeText: "GST" },
      { title: "HSN Search", badgeText: "HSN" },
      { title: "EMI Calculator", icon: Calculator },
    ],
  },
  {
    name: "More",
    tools: [
      { title: "Trademark Registration", badgeText: "TM" },
      { title: "Website Performance Check", icon: Globe },
      { title: "Restaurant POS", badgeText: "POS" },
      {
        title: "Get Shopify Website",
        icon: Store,
        color: "text-emerald-600",
      },
    ],
  },
];

export default function UtilitiesPage() {
  const [search, setSearch] = useState("");

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return CATEGORIES;
    return CATEGORIES.map((cat) => ({
      ...cat,
      tools: cat.tools.filter((t) => t.title.toLowerCase().includes(q)),
    })).filter((cat) => cat.tools.length > 0);
  }, [search]);

  const handleToolClick = (title) => {
    toast.info(`${title} — coming soon.`);
  };

  return (
    <PageShell>
      <PageHeader
        title="Utilities"
        description="Business, marketing, and finance tools for your store."
      />

      <div className="mb-6 relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tools..."
          className="h-9 pl-9 pr-8 text-xs"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="space-y-4">
        {!search.trim() && (
          <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2.5 mb-6">
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-foreground">
                Latest Releases
              </h2>
              <span className="rounded bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
                New
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-6">
              {LATEST_RELEASES.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.title}
                    type="button"
                    onClick={() => handleToolClick(tool.title)}
                    className="flex flex-col items-center group cursor-pointer text-center"
                  >
                    <div
                      className={`${tool.bg} w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-sm group-hover:-translate-y-0.5 transition-transform`}
                    >
                      {Icon ? (
                        <Icon className="h-6 w-6" />
                      ) : (
                        <span className="text-sm font-bold">
                          {tool.badgeText}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-semibold text-foreground mt-3 leading-tight max-w-[5.5rem]">
                      {tool.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {filteredCategories.map((cat) => (
          <section
            key={cat.name}
            className="rounded-lg border border-border bg-card p-6 shadow-sm"
          >
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-6">
              {cat.name}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-y-8 gap-x-6">
              {cat.tools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.title}
                    type="button"
                    onClick={() => handleToolClick(tool.title)}
                    className="flex flex-col items-center group cursor-pointer text-center"
                  >
                    <div
                      className={`w-12 h-12 flex items-center justify-center ${
                        tool.color || "text-foreground"
                      } group-hover:scale-110 transition-transform`}
                    >
                      {Icon ? (
                        <Icon className="h-7 w-7 stroke-[1.5]" />
                      ) : (
                        <span className="rounded border border-border px-2 py-1 text-[10px] font-bold uppercase">
                          {tool.badgeText}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-semibold text-muted-foreground mt-3 leading-tight max-w-[6rem]">
                      {tool.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
