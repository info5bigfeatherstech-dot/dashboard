"use client";

export default function BrandLogo({
  logoUrl,
  brandName = "Verve & Co.",
  size = "md",
}) {
  const isCustom = Boolean(logoUrl);
  const src = logoUrl || "/verve-logo.jpg";

  if (isCustom) {
    return (
      <div className="flex items-center min-w-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={brandName}
          className={`${
            size === "sm" ? "h-16" : "h-14 sm:h-16"
          } w-auto max-w-[200px] shrink-0 object-contain`}
        />
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center overflow-hidden shrink-0 ${
        size === "sm" ? "h-16 w-16" : "h-14 w-14 sm:h-16 sm:w-16"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={brandName}
        className="h-full w-full object-contain scale-[1.8] mix-blend-multiply"
      />
    </div>
  );
}
