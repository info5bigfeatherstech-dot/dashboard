"use client";

export default function BannerSection({ props, theme }) {
  const radius = `${theme.radius ?? 8}px`;
  const isAccent = props.variant !== "subtle";

  return (
    <section className="px-6 py-6">
      <div
        className="mx-auto max-w-5xl px-6 py-8 text-center"
        style={{
          backgroundColor: isAccent ? theme.primaryColor || "#2563EB" : "#F3F4F6",
          color: isAccent ? "#FFFFFF" : "#111827",
          borderRadius: radius,
        }}
      >
        <h3 className="text-lg font-semibold">{props.heading}</h3>
        {props.subheading && (
          <p className={`mt-1 text-xs sm:text-sm ${isAccent ? "text-white/85" : "text-gray-600"}`}>
            {props.subheading}
          </p>
        )}
        {props.buttonLabel && (
          <span
            className="mt-4 inline-block px-4 py-2 text-xs font-semibold"
            style={{
              backgroundColor: isAccent ? "#FFFFFF" : theme.primaryColor || "#2563EB",
              color: isAccent ? theme.primaryColor || "#2563EB" : "#FFFFFF",
              borderRadius: radius,
            }}
          >
            {props.buttonLabel}
          </span>
        )}
      </div>
    </section>
  );
}
