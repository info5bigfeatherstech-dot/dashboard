"use client";

import { useRef, useState } from "react";
import { Upload, Plus, X, ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function ImageGalleryInput({
  images = [],
  onChange,
  label = "Hero Images",
}) {
  const fileInputRef = useRef(null);
  const [urlInput, setUrlInput] = useState("");

  const handleFilesSelected = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    Promise.all(
      files.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.readAsDataURL(file);
          })
      )
    ).then((dataUrls) => {
      const valid = dataUrls.filter(Boolean);
      if (valid.length > 0) {
        onChange([...images, ...valid]);
      }
    });

    e.target.value = "";
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    onChange([...images, trimmed]);
    setUrlInput("");
  };

  const handleRemove = (index) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <Label className="text-xs">{label}</Label>
        <span className="text-[0.6875rem] text-muted-foreground">
          {images.length} {images.length === 1 ? "image" : "images"}
        </span>
      </div>

      {/* Upload Dropzone Button */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFilesSelected}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-page/60 px-3 py-4 text-center hover:border-primary/60 hover:bg-primary-soft/30 transition-colors cursor-pointer"
      >
        <Upload className="h-4 w-4 text-primary" />
        <span className="text-xs font-medium text-foreground">
          Upload images
        </span>
        <span className="text-[0.6875rem] text-muted-foreground">
          Select one or multiple files (PNG, JPG, WebP)
        </span>
      </button>

      {/* Add by URL */}
      <div className="flex items-center gap-1.5">
        <Input
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddUrl();
            }
          }}
          placeholder="Or paste image URL..."
          className="h-8 text-xs"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddUrl}
          className="h-8 px-2.5 shrink-0"
          aria-label="Add image URL"
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Thumbnails */}
      {images.length > 0 ? (
        <div className="grid grid-cols-3 gap-2 pt-1">
          {images.map((src, idx) => (
            <div
              key={`${idx}-${src.slice(0, 24)}`}
              className="group relative aspect-video overflow-hidden rounded-md border border-border bg-muted"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`Hero slide ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white opacity-90 hover:bg-destructive transition-opacity"
                aria-label={`Remove image ${idx + 1}`}
              >
                <X className="h-3 w-3" />
              </button>
              <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1 text-[0.625rem] font-medium text-white">
                {idx + 1}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center gap-1.5 rounded-md border border-border bg-muted/40 py-3 text-xs text-muted-foreground">
          <ImageIcon className="h-3.5 w-3.5" />
          <span>No images added</span>
        </div>
      )}
    </div>
  );
}
