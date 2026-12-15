"use client";

/**
 * Consistent outer spacing wrapper for dashboard pages.
 */
export default function PageShell({ children }) {
  return (
    <div className="w-full max-w-[1600px] mx-auto p-4 sm:p-6">
      {children}
    </div>
  );
}
