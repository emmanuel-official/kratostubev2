export function formatCompact(num) {
  if (num === null || num === undefined || Number.isNaN(num)) return "—";
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(num);
}

export function formatNumber(num) {
  if (num === null || num === undefined || Number.isNaN(num)) return "—";
  return new Intl.NumberFormat("en-US").format(Math.round(num));
}

export function formatHours(hoursDecimal) {
  if (hoursDecimal === null || hoursDecimal === undefined) return "—";
  if (hoursDecimal < 1) return `${Math.round(hoursDecimal * 60)}m`;
  return `${formatCompact(hoursDecimal)}h`;
}

export function formatPercent(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(digits)}%`;
}

export function formatDateLabel(date, range) {
  const d = new Date(date);
  if (range === "1D") {
    return d.toLocaleTimeString("en-US", { hour: "numeric" });
  }
  if (range === "90D") {
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
  return d.toLocaleDateString("en-US", { weekday: "short", day: "numeric" });
}
