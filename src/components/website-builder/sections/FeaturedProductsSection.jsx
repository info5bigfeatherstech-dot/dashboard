"use client";

const PREVIEW_PRODUCTS = [
  { name: "Classic Cotton Kurta", price: "₹1,899" },
  { name: "Leather Tote Bag", price: "₹3,499" },
  { name: "Ceramic Dinner Set", price: "₹2,750" },
  { name: "Wireless Headphones", price: "₹6,499" },
];

export default function FeaturedProductsSection({ props, theme }) {
  const radius = `${theme.radius ?? 8}px`;
  const cols = props.variant === "2-col" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-4";

  return (
    <section className="px-6 py-8 border-t border-gray-100">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-6">
          <h2 className="text-lg font-semibold text-gray-900">{props.heading}</h2>
          {props.subheading && (
            <p className="text-xs text-gray-500 mt-1">{props.subheading}</p>
          )}
        </div>

        <div className={`grid ${cols} gap-4`}>
          {PREVIEW_PRODUCTS.map((item, idx) => (
            <div
              key={idx}
              className="border border-gray-200 bg-white p-3"
              style={{ borderRadius: radius }}
            >
              <div
                className="h-28 bg-gray-100 mb-2.5 flex items-center justify-center text-xs text-gray-400"
                style={{ borderRadius: radius }}
              >
                Product Image
              </div>
              <p className="text-xs font-semibold text-gray-900 truncate">{item.name}</p>
              <p
                className="text-xs font-medium mt-0.5"
                style={{ color: theme.primaryColor || "#2563EB" }}
              >
                {item.price}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
