"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Video,
  ArrowRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
} from "lucide-react";

export default function HeroSection({ props, theme, isLive = false }) {
  const isSplit = props.variant === "split";
  const radius = `${theme.radius ?? 8}px`;
  const primaryColor = theme.primaryColor || "#2563EB";
  const isVideoMode = props.mediaType === "video";

  const images =
    Array.isArray(props.images) && props.images.length > 0
      ? props.images
      : props.imageUrl
      ? [props.imageUrl]
      : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const safeIndex = images.length > 0 ? activeIndex % images.length : 0;

  useEffect(() => {
    if (isVideoMode || images.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [isVideoMode, images.length, isPaused]);

  const handlePrev = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  const renderMedia = (heightClass) => {
    if (isVideoMode) {
      return props.videoUrl ? (
        <video
          src={props.videoUrl}
          controls
          autoPlay
          muted
          loop
          playsInline
          className={`w-full ${heightClass} object-cover border border-gray-200 bg-black shadow-md`}
          style={{ borderRadius: radius }}
        />
      ) : (
        <div
          className={`w-full ${heightClass} border border-dashed border-gray-300 bg-gray-50 flex flex-col items-center justify-center gap-2 text-gray-400`}
          style={{ borderRadius: radius }}
        >
          <Video className="h-6 w-6" />
          <span className="text-xs">Upload or paste a video URL in the editor</span>
        </div>
      );
    }

    if (images.length === 0) return null;

    return (
      <div
        className="relative group overflow-hidden border border-gray-200/80 shadow-lg"
        style={{ borderRadius: radius }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {images.length === 1 ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={images[0]}
            alt={props.heading}
            className={`w-full ${heightClass} object-cover`}
          />
        ) : (
          <>
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${safeIndex * 100}%)` }}
            >
              {images.map((src, idx) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`${idx}-${src.slice(0, 24)}`}
                  src={src}
                  alt={`${props.heading} - Slide ${idx + 1}`}
                  className={`w-full shrink-0 ${heightClass} object-cover`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-md hover:bg-white transition-colors"
              aria-label="Previous hero image"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow-md hover:bg-white transition-colors"
              aria-label="Next hero image"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1 backdrop-blur-xs">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(idx);
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === safeIndex ? "w-5 bg-white" : "w-1.5 bg-white/55"
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <section
      className="px-4 sm:px-6 lg:px-8 pt-8 pb-10 sm:pt-12 sm:pb-14"
      style={{ backgroundColor: theme.backgroundColor || "#FFFFFF" }}
    >
      <div
        className={`mx-auto max-w-7xl ${
          isSplit
            ? "grid gap-8 lg:gap-12 md:grid-cols-2 items-center text-left"
            : "text-center space-y-7"
        }`}
      >
        <div className={isSplit ? "space-y-5" : "space-y-5 max-w-3xl mx-auto"}>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide"
            style={{
              backgroundColor: `${primaryColor}14`,
              color: primaryColor,
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Curated Season Collection
          </span>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 leading-[1.15]">
            {props.heading}
          </h1>

          <p
            className={`text-sm sm:text-base lg:text-lg text-gray-600 leading-relaxed ${
              isSplit ? "max-w-xl" : "max-w-2xl mx-auto"
            }`}
          >
            {props.subheading}
          </p>

          {props.buttonLabel && (
            <div
              className={`flex flex-wrap items-center gap-3 pt-1 ${
                isSplit ? "justify-start" : "justify-center"
              }`}
            >
              {isLive ? (
                <>
                  <Link
                    href={props.buttonLink || "/shop"}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-all"
                    style={{
                      backgroundColor: primaryColor,
                      borderRadius: radius,
                    }}
                  >
                    {props.buttonLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-50 transition-colors"
                    style={{ borderRadius: radius }}
                  >
                    Browse Catalog
                  </Link>
                </>
              ) : (
                <span
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white shadow-sm"
                  style={{
                    backgroundColor: primaryColor,
                    borderRadius: radius,
                  }}
                >
                  {props.buttonLabel}
                  <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </div>
          )}
        </div>

        <div className={isSplit ? "" : "mt-4"}>
          {renderMedia(isSplit ? "h-64 sm:h-80 lg:h-[400px]" : "h-56 sm:h-80 lg:h-[420px]")}
        </div>
      </div>

      {/* Storefront Trust Strip */}
      <div className="mx-auto max-w-7xl mt-10 pt-6 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center sm:text-left">
        <div className="flex items-center justify-center sm:justify-start gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: `${primaryColor}12`, color: primaryColor }}
          >
            <Truck className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-900">Free Express Shipping</p>
            <p className="text-[0.6875rem] text-gray-500">On all orders above ₹999</p>
          </div>
        </div>

        <div className="flex items-center justify-center sm:justify-start gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: `${primaryColor}12`, color: primaryColor }}
          >
            <RotateCcw className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-900">14-Day Easy Returns</p>
            <p className="text-[0.6875rem] text-gray-500">Hassle-free doorstep pickup</p>
          </div>
        </div>

        <div className="flex items-center justify-center sm:justify-start gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: `${primaryColor}12`, color: primaryColor }}
          >
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-900">100% Secure Checkout</p>
            <p className="text-[0.6875rem] text-gray-500">UPI, Cards &amp; Cash on Delivery</p>
          </div>
        </div>
      </div>
    </section>
  );
}
