"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageGalleryInput from "@/components/website-builder/ImageGalleryInput";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEFAULT_SECTION_TEMPLATES } from "@/mock/website";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";

const VARIANT_OPTIONS = {
  hero: [
    { label: "Centered", value: "centered" },
    { label: "Split 2-Column", value: "split" },
  ],
  featured_products: [
    { label: "4 Columns", value: "4-col" },
    { label: "2 Columns", value: "2-col" },
  ],
  banner: [
    { label: "Primary Accent", value: "accent" },
    { label: "Subtle Gray", value: "subtle" },
  ],
};

export default function SectionEditor({ section }) {
  const updateSectionProps = useWebsiteBuilderStore(
    (s) => s.updateSectionProps,
  );

  if (!section) {
    return (
      <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
        Select a section from the left panel to edit its content.
      </div>
    );
  }

  const label = DEFAULT_SECTION_TEMPLATES[section.type]?.label || section.type;
  const props = section.props || {};
  const variants = VARIANT_OPTIONS[section.type];

  const update = (key, value) =>
    updateSectionProps(section.id, { [key]: value });

  return (
    <div className="space-y-4">
      <div className="border-b border-border pb-2.5">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Editing Section
        </p>
        <h3 className="text-sm font-semibold text-foreground mt-0.5">
          {label}
        </h3>
      </div>

      {"heading" in props && (
        <div className="space-y-1.5">
          <Label className="text-xs">Heading</Label>
          <Input
            value={props.heading || ""}
            onChange={(e) => update("heading", e.target.value)}
            className="h-9 text-sm"
          />
        </div>
      )}

      {"subheading" in props && (
        <div className="space-y-1.5">
          <Label className="text-xs">Subheading</Label>
          <Textarea
            value={props.subheading || ""}
            onChange={(e) => update("subheading", e.target.value)}
            rows={2}
            className="text-sm"
          />
        </div>
      )}

      {"quote" in props && (
        <div className="space-y-1.5">
          <Label className="text-xs">Quote</Label>
          <Textarea
            value={props.quote || ""}
            onChange={(e) => update("quote", e.target.value)}
            rows={3}
            className="text-sm"
          />
        </div>
      )}

      {"author" in props && (
        <div className="space-y-1.5">
          <Label className="text-xs">Author</Label>
          <Input
            value={props.author || ""}
            onChange={(e) => update("author", e.target.value)}
            className="h-9 text-sm"
          />
        </div>
      )}

      {"items" in props && (
        <div className="space-y-1.5">
          <Label className="text-xs">Categories (comma separated)</Label>
          <Input
            value={props.items || ""}
            onChange={(e) => update("items", e.target.value)}
            className="h-9 text-sm"
          />
        </div>
      )}

      {("images" in props || "imageUrl" in props) && (
        <ImageGalleryInput
          images={
            Array.isArray(props.images)
              ? props.images
              : props.imageUrl
                ? [props.imageUrl]
                : []
          }
          onChange={(nextImages) =>
            updateSectionProps(section.id, {
              images: nextImages,
              imageUrl: nextImages[0] || "",
            })
          }
        />
      )}

      {"buttonLabel" in props && (
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Button Label</Label>
            <Input
              value={props.buttonLabel || ""}
              onChange={(e) => update("buttonLabel", e.target.value)}
              className="h-9 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Button Link</Label>
            <Input
              value={props.buttonLink || ""}
              onChange={(e) => update("buttonLink", e.target.value)}
              className="h-9 text-sm"
            />
          </div>
        </div>
      )}

      {"brandName" in props && (
        <div className="space-y-1.5">
          <Label className="text-xs">Brand Name</Label>
          <Input
            value={props.brandName || ""}
            onChange={(e) => update("brandName", e.target.value)}
            className="h-9 text-sm"
          />
        </div>
      )}

      {"tagline" in props && (
        <div className="space-y-1.5">
          <Label className="text-xs">Tagline</Label>
          <Input
            value={props.tagline || ""}
            onChange={(e) => update("tagline", e.target.value)}
            className="h-9 text-sm"
          />
        </div>
      )}

      {variants && (
        <div className="space-y-1.5">
          <Label className="text-xs">Layout Variant</Label>
          <Select
            value={props.variant || variants[0].value}
            onValueChange={(val) => update("variant", val)}
          >
            <SelectTrigger className="h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {variants.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}
