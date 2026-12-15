"use client";

export default function HeroSection({ props, theme }) {
  const isSplit = props.variant === "split";
  const radius = `${theme.radius ?? 8}px`;

  return (
    <section
      className="px-6 py-10 sm:py-12"
      style={{ backgroundColor: theme.backgroundColor || "#FFFFFF" }}
    >
      <div
        className={`mx-auto max-w-5xl ${
          isSplit ? "grid gap-8 md:grid-cols-2 items-center text-left" : "text-center space-y-5"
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

        {props.imageUrl && (
          <div className={isSplit ? "" : "mt-6"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={props.imageUrl}
              alt={props.heading}
              className="w-full h-48 sm:h-60 object-cover border border-gray-200"
              style={{ borderRadius: radius }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
