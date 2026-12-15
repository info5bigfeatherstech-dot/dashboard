"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function HeroSection({ props, theme }) {
  const isSplit = props.variant === "split";
  const radius = `${theme.radius ?? 8}px`;

  const images =
    Array.isArray(props.images) && props.images.length > 0
      ? props.images
      : props.imageUrl
      ? [props.imageUrl]
      : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = images.length > 0 ? activeIndex % images.length : 0;

  const handlePrev = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <section
      className="px-6 py-10 sm:py-12"
      style={{ backgroundColor: theme.backgroundColor || "#FFFFFF" }}
    >
      <div
        className={`mx-auto max-w-5xl ${
          isSplit
            ? "grid gap-8 md:grid-cols-2 items-center text-left"
            : "text-center space-y-5"
        }`}
      >
        <div className="space-y-4">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            {props.heading}
          </h1>
          <p className="text-sm sm:text-base text-gray-600 max-w-xl mx-auto">
            {props.subheading}
          </p>
          {props.buttonLabel && (
            <div>
              <span
                className="inline-block px-5 py-2.5 text-sm font-medium text-white shadow-sm"
                style={{
                  backgroundColor: theme.primaryColor || "#2563EB",
                  borderRadius: radius,
                }}
              >
                {props.buttonLabel}
              </span>
            </div>
          )}
        </div>

        {images.length > 0 && (
          <div className={`relative group ${isSplit ? "" : "mt-6"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[safeIndex]}
              alt={`${props.heading} - Slide ${safeIndex + 1}`}
              className="w-full h-48 sm:h-64 object-cover border border-gray-200 transition-all duration-300"
              style={{ borderRadius: radius }}
            />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow hover:bg-white transition-colors"
                  aria-label="Previous hero image"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow hover:bg-white transition-colors"
                  aria-label="Next hero image"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1">
                  {images.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveIndex(idx);
                      }}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === safeIndex ? "w-4 bg-white" : "w-1.5 bg-white/55"
                      }`}
                      aria-label={`Go to slide ${idx + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
