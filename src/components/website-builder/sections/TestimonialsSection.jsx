"use client";

export default function TestimonialsSection({ props, theme }) {
  const radius = `${theme.radius ?? 8}px`;

  return (
    <section className="px-6 py-8 border-t border-gray-100">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{props.heading}</h2>
        <div
          className="border border-gray-200 bg-gray-50 p-6"
          style={{ borderRadius: radius }}
        >
          <p className="text-sm italic text-gray-700">&ldquo;{props.quote}&rdquo;</p>
          <p className="mt-3 text-xs font-semibold text-gray-900">{props.author}</p>
        </div>
      </div>
    </section>
  );
}
