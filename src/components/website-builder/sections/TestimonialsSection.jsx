"use client";

import { Quote, Star, BadgeCheck } from "lucide-react";

export default function TestimonialsSection({ props, theme }) {
  const radius = `${theme.radius ?? 8}px`;
  const primaryColor = theme.primaryColor || "#2563EB";

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-12 sm:py-14 border-t border-gray-100 bg-gray-50/50">
      <div className="mx-auto max-w-4xl text-center">
        <p
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: primaryColor }}
        >
          Customer Stories
        </p>
        <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 mb-8">
          {props.heading}
        </h2>

        <div
          className="relative border border-gray-200 bg-white p-8 sm:p-10 shadow-xs"
          style={{ borderRadius: radius }}
        >
          <div className="flex items-center justify-center gap-1 text-amber-400 mb-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-current" />
            ))}
          </div>

          <Quote
            className="h-7 w-7 mx-auto mb-3 opacity-25"
            style={{ color: primaryColor }}
          />

          <p className="text-base sm:text-lg font-medium text-gray-800 leading-relaxed max-w-2xl mx-auto">
            &ldquo;{props.quote}&rdquo;
          </p>

          <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-900">
            <span>{props.author}</span>
            <BadgeCheck
              className="h-4 w-4"
              style={{ color: primaryColor }}
            />
            <span className="font-normal text-gray-500">Verified Buyer</span>
          </div>
        </div>
      </div>
    </section>
  );
}
