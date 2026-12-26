"use client";

import { useRef } from "react";
import { Upload, X, Store, Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";

const DEFAULT_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "Profile", href: "/profile" },
];

export default function LogoBrandingFields() {
  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const updateTheme = useWebsiteBuilderStore((s) => s.updateTheme);
  const logoInputRef = useRef(null);

  const navLinks = Array.isArray(theme?.navLinks)
    ? theme.navLinks
    : DEFAULT_NAV_LINKS;

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateTheme({ logoUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const updateLink = (index, patch) => {
    const next = navLinks.map((item, i) =>
      i === index ? { ...item, ...patch } : item
    );
    updateTheme({ navLinks: next });
  };

  const addLink = () => {
    updateTheme({
      navLinks: [...navLinks, { label: "New Link", href: "/shop" }],
    });
  };

  const removeLink = (index) => {
    updateTheme({
      navLinks: navLinks.filter((_, i) => i !== index),
    });
  };

  const moveLink = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= navLinks.length) return;
    const next = [...navLinks];
    [next[index], next[target]] = [next[target], next[index]];
    updateTheme({ navLinks: next });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs">Store / Brand Name</Label>
        <Input
          value={theme.brandName ?? "Digital Showroom"}
          onChange={(e) => updateTheme({ brandName: e.target.value })}
          placeholder="Your Store Name"
          className="h-9 text-sm"
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Store Logo</Label>
        <input
          ref={logoInputRef}
          type="file"
          accept="image/*"
          onChange={handleLogoUpload}
          className="hidden"
        />

        {theme.logoUrl ? (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-page p-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={theme.logoUrl}
                alt="Store logo preview"
                className="h-9 w-auto max-w-[110px] rounded object-contain bg-white border border-border p-0.5"
              />
              <span className="text-[0.6875rem] text-muted-foreground truncate">
                Custom logo active
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
              onClick={() => updateTheme({ logoUrl: "" })}
              title="Remove logo"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-page/60 px-3 py-2.5 text-xs text-muted-foreground">
            <Store className="h-4 w-4 text-primary shrink-0" />
            <span>Using default icon. Upload a logo below.</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs shrink-0"
            onClick={() => logoInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            Upload Logo
          </Button>
          <Input
            value={theme.logoUrl || ""}
            onChange={(e) => updateTheme({ logoUrl: e.target.value })}
            placeholder="Or paste logo URL..."
            className="h-8 text-xs"
          />
        </div>
      </div>

      {/* Navbar Links Editor */}
      <div className="space-y-2.5 border-t border-border pt-3.5">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Navbar Links</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 gap-1 px-2 text-xs"
            onClick={addLink}
          >
            <Plus className="h-3 w-3" />
            Add Link
          </Button>
        </div>

        <div className="space-y-2">
          {navLinks.map((link, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-border bg-page/50 p-2 space-y-1.5"
            >
              <div className="flex items-center gap-1.5">
                <Input
                  value={link.label}
                  onChange={(e) => updateLink(idx, { label: e.target.value })}
                  placeholder="Label (e.g. Shop)"
                  className="h-7 text-xs bg-background"
                />
                <button
                  type="button"
                  onClick={() => moveLink(idx, -1)}
                  disabled={idx === 0}
                  className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                  title="Move up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveLink(idx, 1)}
                  disabled={idx === navLinks.length - 1}
                  className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                  title="Move down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeLink(idx)}
                  className="p-1 text-muted-foreground hover:text-destructive"
                  title="Remove link"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <Input
                value={link.href}
                onChange={(e) => updateLink(idx, { href: e.target.value })}
                placeholder="Path (e.g. /shop)"
                className="h-7 text-xs font-mono bg-background"
              />
            </div>
          ))}

          {navLinks.length === 0 && (
            <p className="text-[0.6875rem] text-muted-foreground text-center py-2">
              No navbar links. Click &quot;Add Link&quot; above.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
