"use client";

import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";

export default function BannerSection({ props, theme, isLive = false }) {
  const radius = `${theme.radius ?? 8}px`;
  const primaryColor = theme.primaryColor || "#2563EB";
  const isAccent = props.variant !== "subtle";

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-10">
      <div
        className="relative overflow-hidden mx-auto max-w-7xl px-6 py-12 sm:px-12 sm:py-14 text-center shadow-sm"
        style={{
          backgroundColor: isAccent ? primaryColor : "#F3F4F6",
          color: isAccent ? "#FFFFFF" : "#111827",
          borderRadius: radius,
        }}
      >
        {/* Subtle decorative circles */}
        {isAccent && (
          <>
            <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -right-16 -bottom-16 h-56 w-56 rounded-full bg-white/10" />
          </>
        )}

        <div className="relative z-10 max-w-2xl mx-auto space-y-4">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-wider ${
              isAccent
                ? "bg-white/20 text-white"
                : "bg-gray-200/80 text-gray-800"
            }`}
          >
            <Tag className="h-3 w-3" />
            Limited Time Offer
          </span>

          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {props.heading}
          </h3>

          {props.subheading && (
            <p
              className={`text-sm sm:text-base ${
                isAccent ? "text-white/90" : "text-gray-600"
              }`}
            >
              {props.subheading}
            </p>
          )}

          {props.buttonLabel &&
            (isLive ? (
              <div className="pt-2">
                <Link
                  href={props.buttonLink || "/shop"}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity"
                  style={{
                    backgroundColor: isAccent ? "#FFFFFF" : primaryColor,
                    color: isAccent ? primaryColor : "#FFFFFF",
                    borderRadius: radius,
                  }}
                >
                  {props.buttonLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="pt-2">
                <span
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold"
                  style={{
                    backgroundColor: isAccent ? "#FFFFFF" : primaryColor,
                    color: isAccent ? primaryColor : "#FFFFFF",
                    borderRadius: radius,
                  }}
                >
                  {props.buttonLabel}
                </span>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
