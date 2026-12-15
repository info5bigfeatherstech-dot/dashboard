/**
 * Format a numeric value as Indian Rupees (INR).
 */
export function formatCurrency(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return "₹0";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

/**
 * Format a number with Indian locale grouping (e.g. 1,04,815).
 */
export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "0";
  }
  return new Intl.NumberFormat("en-IN").format(Number(value));
}

/**
 * Format a percentage value.
 */
export function formatPercent(value, decimals = 2) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "0%";
  }
  return `${Number(value).toFixed(decimals)}%`;
}

/**
 * Format an ISO date string into a concise readable date.
 */
export function formatDate(dateString) {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Export an array of objects to a downloadable CSV file.
 */
export function exportToCsv(filename, rows, columns) {
  if (!rows || rows.length === 0) return;

  const headers = columns.map((col) => `"${String(col.label).replace(/"/g, '""')}"`).join(",");
  const lines = rows.map((row) =>
    columns
      .map((col) => {
        const raw = typeof col.value === "function" ? col.value(row) : row[col.key];
        const str = raw === null || raw === undefined ? "" : String(raw);
        return `"${str.replace(/"/g, '""')}"`;
      })
      .join(",")
  );

  const csvContent = [headers, ...lines].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
