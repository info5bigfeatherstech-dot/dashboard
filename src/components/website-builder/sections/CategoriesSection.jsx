"use client";

export default function CategoriesSection({ props, theme }) {
  const categories = String(props.items || "Apparel, Home, Tech, Accessories")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const radius = `${theme.radius ?? 8}px`;

  return (
    <section className="px-6 py-8 border-t border-gray-100">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 text-center">
        {props.heading}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-5xl mx-auto">
        {categories.map((cat, idx) => (
          <div
            key={idx}
            className="border border-gray-200 bg-gray-50 p-4 text-center text-sm font-medium text-gray-800"
            style={{ borderRadius: radius }}
          >
            {cat}
          </div>
        ))}
      </div>
    </section>
  );
}
