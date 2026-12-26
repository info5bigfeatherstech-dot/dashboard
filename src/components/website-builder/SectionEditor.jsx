"use client";

import { useRef } from "react";
import { ImageIcon, Video, Upload, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageGalleryInput from "@/components/website-builder/ImageGalleryInput";
import LogoBrandingFields from "@/components/website-builder/LogoBrandingFields";
import SaveChangesButton from "@/components/website-builder/SaveChangesButton";
import { cn } from "@/lib/utils";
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

export default function SectionEditor({ section, selectedSectionId }) {
  const videoInputRef = useRef(null);
  const updateSectionProps = useWebsiteBuilderStore(
    (s) => s.updateSectionProps,
  );

  if (selectedSectionId === "header-logo") {
    return (
      <div className="space-y-4">
        <div className="border-b border-border pb-2.5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Editing Header
          </p>
          <h3 className="text-sm font-semibold text-foreground mt-0.5">
            Store Logo &amp; Brand Name
          </h3>
        </div>
        <LogoBrandingFields />
        <SaveChangesButton />
      </div>
    );
  }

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

      {(section.type === "hero" || "images" in props || "imageUrl" in props) && (
        <div className="space-y-3">
          {section.type === "hero" && (
            <div className="space-y-1.5">
              <Label className="text-xs">Media Type</Label>
              <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-page p-1">
                <button
                  type="button"
                  onClick={() => update("mediaType", "image")}
                  className={cn(
                    "flex h-8 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors",
                    (props.mediaType || "image") === "image"
                      ? "bg-background text-primary shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Image
                </button>
                <button
                  type="button"
                  onClick={() => update("mediaType", "video")}
                  className={cn(
                    "flex h-8 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors",
                    props.mediaType === "video"
                      ? "bg-background text-primary shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Video className="h-3.5 w-3.5" />
                  Video
                </button>
              </div>
            </div>
          )}

          {section.type === "hero" && props.mediaType === "video" ? (
            <div className="space-y-2.5">
              <Label className="text-xs">Hero Video</Label>
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = URL.createObjectURL(file);
                  update("videoUrl", url);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-page/60 px-3 py-4 text-center hover:border-primary/60 hover:bg-primary-soft/30 transition-colors cursor-pointer"
              >
                <Upload className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium text-foreground">
                  Upload video
                </span>
                <span className="text-[0.6875rem] text-muted-foreground">
                  MP4, WebM (single video, no slider)
                </span>
              </button>

              <div className="flex items-center gap-1.5">
                <Input
                  value={props.videoUrl || ""}
                  onChange={(e) => update("videoUrl", e.target.value)}
                  placeholder="Or paste video URL (.mp4, .webm)..."
                  className="h-8 text-xs"
                />
                {props.videoUrl && (
                  <button
                    type="button"
                    onClick={() => update("videoUrl", "")}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-destructive"
                    aria-label="Clear video"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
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
        </div>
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

      <SaveChangesButton />
    </div>
  );
}
