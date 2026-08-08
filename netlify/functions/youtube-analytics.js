// GET /.netlify/functions/youtube-analytics?start=YYYY-MM-DD&end=YYYY-MM-DD
// GET /.netlify/functions/youtube-analytics?probe=1
//
// Server-side only: mints a short-lived access token from the stored
// refresh token, then queries the real YouTube Analytics API for daily
// views / watch time / subscribers gained. The client secret and refresh
// token never reach the browser — only this function's Node runtime sees
// them (they're read from non-VITE_-prefixed env vars, so Vite never
// inlines them into the client bundle).
//
// Note: the public YouTube Analytics API's finest supported dimension is
// "day" — there is no supported hourly breakdown for third-party API
// access, so this endpoint intentionally doesn't serve the 1D range.
import { mintAccessToken, json } from "./_shared/google.js";

export const handler = async (event) => {
  const { start, end, probe } = event.queryStringParameters || {};

  const clientId = process.env.YT_CLIENT_ID;
  const clientSecret = process.env.YT_CLIENT_SECRET;
  const refreshToken = process.env.YT_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return json(200, {
      configured: false,
      error: "Analytics OAuth isn't configured. See README.md 'Real Analytics API' section.",
    });
  }

  let accessToken;
  try {
    accessToken = await mintAccessToken({ clientId, clientSecret, refreshToken });
  } catch (err) {
    return json(200, { configured: true, ok: false, error: err.message });
  }

  if (probe) {
    return json(200, { configured: true, ok: true });
  }

  if (!start || !end) {
    return json(400, { configured: true, error: "Missing required start/end query params (YYYY-MM-DD)." });
  }

  try {
    const url = new URL("https://youtubeanalytics.googleapis.com/v2/reports");
    url.searchParams.set("ids", "channel==MINE");
    url.searchParams.set("startDate", start);
    url.searchParams.set("endDate", end);
    url.searchParams.set("metrics", "views,estimatedMinutesWatched,subscribersGained");
    url.searchParams.set("dimensions", "day");
    url.searchParams.set("sort", "day");

    const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const message = data.error?.message || `YouTube Analytics API error (${res.status}).`;
      return json(res.status, { configured: true, ok: false, error: message });
    }

    const rows = (data.rows || []).map(([date, views, minutes, subs]) => ({
      date,
      views: Number(views) || 0,
      watchHours: (Number(minutes) || 0) / 60,
      subscribers: Number(subs) || 0,
    }));

    return json(200, { configured: true, ok: true, rows });
  } catch (err) {
    return json(500, { configured: true, ok: false, error: err.message || "Unexpected analytics error." });
  }
};
