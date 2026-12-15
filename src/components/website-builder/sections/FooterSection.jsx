"use client";

export default function FooterSection({ props }) {
  return (
    <footer className="border-t border-gray-200 bg-gray-50 px-6 py-8 text-center">
      <p className="text-sm font-bold text-gray-900">{props.brandName}</p>
      {props.tagline && (
        <p className="mt-1 text-xs text-gray-500">{props.tagline}</p>
      )}
      <p className="mt-4 text-[11px] text-gray-400">{props.copyright}</p>
    </footer>
  );
}
