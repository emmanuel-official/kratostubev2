// Talks to the Netlify Functions in netlify/functions/, which broker the
// OAuth-gated YouTube Analytics API server-side. This only works when
// deployed on Netlify (or running `netlify dev` locally) — a plain `vite
// dev` server has no /.netlify/functions/* routes, so calls here will
// simply fail to reach anything and the app falls back to modeled data.
const FN_BASE = "/.netlify/functions";

function toISODate(d) {
  return d.toISOString().slice(0, 10);
}

/**
 * Returns the real-API date window for a given UI range, plus the
 * equivalent prior window for period-over-period comparison. Returns null
 * for "1D" — the Analytics API's finest supported dimension is "day", so
 * there's no legitimate way to serve an hourly breakdown from it.
 */
export function getLiveDateWindow(range) {
  if (range === "1D") return null;
  const days = range === "30D" ? 30 : range === "90D" ? 90 : 7;

  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - (days - 1));

  const prevEnd = new Date(start);
  prevEnd.setDate(prevEnd.getDate() - 1);
  const prevStart = new Date(prevEnd);
  prevStart.setDate(prevStart.getDate() - (days - 1));

  return {
    start: toISODate(start),
    end: toISODate(end),
    prevStart: toISODate(prevStart),
    prevEnd: toISODate(prevEnd),
  };
}

async function callFunction(params) {
  const res = await fetch(`${FN_BASE}/youtube-analytics?${new URLSearchParams(params)}`);
  // A 404 here almost always means the functions endpoint isn't reachable
  // (e.g. running plain `vite dev` instead of `netlify dev`) rather than a
  // real API error — treat both as "not available" the same way.
  if (res.status === 404) throw new Error("Analytics function not reachable.");
  const data = await res.json();
  if (!data.configured || !data.ok) throw new Error(data.error || "Analytics not available.");
  return data;
}

export async function probeLiveAnalytics() {
  try {
    const data = await callFunction({ probe: "1" });
    return { configured: Boolean(data.configured), connected: Boolean(data.ok) };
  } catch {
    return { configured: false, connected: false };
  }
}

/** Fetches real current + previous period series in parallel. Throws on any failure so the caller can fall back cleanly. */
export async function fetchLiveWindow(range) {
  const window = getLiveDateWindow(range);
  if (!window) throw new Error("Live analytics doesn't support the 1D range.");

  const [current, previous] = await Promise.all([
    callFunction({ start: window.start, end: window.end }),
    callFunction({ start: window.prevStart, end: window.prevEnd }),
  ]);

  return { series: current.rows || [], previousSeries: previous.rows || [] };
}
