"use client";

export default function BrandLogo({
  logoUrl,
  brandName = "DigiVentureX",
  size = "md",
}) {
  const src = logoUrl || "/digiventurex-logo.jpg";

  return (
    <div className="flex items-center min-w-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={brandName}
        className={`${
          size === "sm"
            ? "h-24 sm:h-28 max-w-[320px]"
            : "h-16 sm:h-20 max-w-[300px]"
        } w-auto shrink-0 object-contain mix-blend-multiply`}
      />
    </div>
  );
}
