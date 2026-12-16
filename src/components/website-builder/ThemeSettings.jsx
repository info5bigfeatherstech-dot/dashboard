"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import LogoBrandingFields from "@/components/website-builder/LogoBrandingFields";
import SaveChangesButton from "@/components/website-builder/SaveChangesButton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";

const FONT_OPTIONS = [
  "Inter",
  "Poppins",
  "Playfair Display",
  "Manrope",
];

export default function ThemeSettings() {
  const theme = useWebsiteBuilderStore((s) => s.config.theme);
  const updateTheme = useWebsiteBuilderStore((s) => s.updateTheme);

  return (
    <div className="space-y-5">
      {/* Branding & Logo */}
      <div className="space-y-3.5">
        <div className="border-b border-border pb-2.5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Brand Identity
          </p>
          <h3 className="text-sm font-semibold text-foreground mt-0.5">
            Store Logo & Name
          </h3>
        </div>

        <LogoBrandingFields />
      </div>

      {/* Colors & Typography */}
      <div className="space-y-4">
        <div className="border-b border-border pb-2.5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Global Theme
          </p>
          <h3 className="text-sm font-semibold text-foreground mt-0.5">
            Colors & Typography
          </h3>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Primary Color</Label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={theme.primaryColor || "#2563EB"}
              onChange={(e) => updateTheme({ primaryColor: e.target.value })}
              className="h-9 w-11 cursor-pointer rounded border border-border bg-background p-0.5"
              aria-label="Primary color picker"
            />
            <Input
              value={theme.primaryColor || "#2563EB"}
              onChange={(e) => updateTheme({ primaryColor: e.target.value })}
              className="h-9 text-sm font-mono"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Background Color</Label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={theme.backgroundColor || "#FFFFFF"}
              onChange={(e) => updateTheme({ backgroundColor: e.target.value })}
              className="h-9 w-11 cursor-pointer rounded border border-border bg-background p-0.5"
              aria-label="Background color picker"
            />
            <Input
              value={theme.backgroundColor || "#FFFFFF"}
              onChange={(e) => updateTheme({ backgroundColor: e.target.value })}
              className="h-9 text-sm font-mono"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Font Family</Label>
          <Select
            value={theme.fontFamily || "Inter"}
            onValueChange={(val) => updateTheme({ fontFamily: val })}
          >
            <SelectTrigger className="h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FONT_OPTIONS.map((font) => (
                <SelectItem key={font} value={font}>
                  {font}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs">Border Radius</Label>
            <span className="text-xs font-medium text-muted-foreground">
              {theme.radius ?? 8}px
            </span>
          </div>
          <Slider
            value={[theme.radius ?? 8]}
            min={0}
            max={24}
            step={2}
            onValueChange={([val]) => updateTheme({ radius: val })}
          />
        </div>
      </div>

      <SaveChangesButton />
    </div>
  );
}
