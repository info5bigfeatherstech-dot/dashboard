"use client";

import { Monitor, Tablet, Smartphone } from "lucide-react";
import { SECTION_REGISTRY } from "@/components/website-builder/sections";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import { cn } from "@/lib/utils";

const DEVICE_WIDTHS = {
  desktop: "w-full",
  tablet: "w-[768px] max-w-full",
  mobile: "w-[375px] max-w-full",
};

export default function LivePreview({ page }) {
  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const device = useWebsiteBuilderStore((s) => s.device);
  const setDevice = useWebsiteBuilderStore((s) => s.setDevice);
  const selectSection = useWebsiteBuilderStore((s) => s.selectSection);
  const selectedSectionId = useWebsiteBuilderStore((s) => s.selectedSectionId);

  const visibleSections = (page?.sections || []).filter((s) => s.visible);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Device Switcher Bar */}
      <div className="shrink-0 flex items-center justify-between border-b border-border bg-background px-4 py-2">
        <span className="text-xs font-medium text-muted-foreground">
          Preview: <strong className="text-foreground">{page?.name || "Page"}</strong> ({page?.slug || "/"})
        </span>
        <div className="inline-flex items-center rounded-md border border-border bg-page p-0.5">
          {[
            { id: "desktop", icon: Monitor, label: "Desktop" },
            { id: "tablet", icon: Tablet, label: "Tablet" },
            { id: "mobile", icon: Smartphone, label: "Mobile" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setDevice(item.id)}
                className={cn(
                  "flex h-7 w-8 items-center justify-center rounded text-muted-foreground transition-colors",
                  device === item.id && "bg-background text-primary shadow-xs"
                )}
                aria-label={item.label}
                title={item.label}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Storefront Canvas */}
      <div className="flex-1 min-h-0 overflow-y-auto bg-page p-4 flex justify-center items-start">
        <div
          className={cn(
            "h-fit min-h-[520px] rounded-lg border border-border bg-white shadow-sm overflow-hidden transition-all duration-200",
            DEVICE_WIDTHS[device]
          )}
          style={{
            fontFamily: theme.fontFamily || "Inter, sans-serif",
            backgroundColor: theme.backgroundColor || "#FFFFFF",
          }}
        >
          {/* Mini Storefront Navbar (clickable to edit Logo & Brand) */}
          <div
            onClick={() => selectSection("header-logo")}
            title="Click to edit store logo and brand name"
            className={cn(
              "flex items-center justify-between border-b border-gray-200 px-6 py-3 bg-white cursor-pointer transition-all",
              selectedSectionId === "header-logo" &&
                "ring-2 ring-inset ring-primary/70"
            )}
          >
            <div className="flex items-center gap-2">
              {theme.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={theme.logoUrl}
                  alt={theme.brandName || "Store logo"}
                  className="h-6 w-auto max-w-[90px] object-contain"
                />
              )}
              <span className="text-sm font-bold text-gray-900">
                {theme.brandName || "digital SHOWROOM"}
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-xs text-gray-600">
              {(Array.isArray(theme.navLinks)
                ? theme.navLinks
                : [
                    { label: "Home", href: "/" },
                    { label: "Shop", href: "/shop" },
                    { label: "Wishlist", href: "/wishlist" },
                    { label: "Profile", href: "/profile" },
                  ]
              ).map((item, idx) => (
                <span key={idx}>{item.label || "Link"}</span>
              ))}
            </div>
          </div>

          {visibleSections.length === 0 ? (
            <div className="p-12 text-center text-xs text-gray-400">
              No visible sections on this page. Enable or add a section on the left.
            </div>
          ) : (
            visibleSections.map((section) => {
              const SectionComponent = SECTION_REGISTRY[section.type];
              if (!SectionComponent) return null;
              return (
                <div
                  key={section.id}
                  onClick={() => selectSection(section.id)}
                  className={cn(
                    "relative cursor-pointer transition-all",
                    selectedSectionId === section.id &&
                      "ring-2 ring-inset ring-primary/70"
                  )}
                >
                  <SectionComponent props={section.props} theme={theme} />
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
