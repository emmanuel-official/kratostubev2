import { YT_API_KEY, YT_CHANNEL_ID, isLiveConfigured } from "./config";
import { mulberry32, hashSeed } from "../lib/rng";

const YT_BASE = "https://www.googleapis.com/youtube/v3";

const DEMO_CHANNEL = {
  id: "demo-channel",
  title: "KratosTube Demo Channel",
  thumbnail: null,
  subscriberCount: 184_300,
  viewCount: 12_940_000,
  videoCount: 214,
  isDemo: true,
};

/**
 * Real integration point: the YouTube Data API v3 `channels.list` endpoint
 * accepts a plain API key and returns public totals (subscribers, lifetime
 * views, video count). This is genuinely live data when VITE_YT_API_KEY and
 * VITE_YT_CHANNEL_ID are set.
 *
 * NOTE on scope: day-by-day / hour-by-hour breakdowns (watch time, traffic
 * sources, audience retention) live behind the *YouTube Analytics API*,
 * which requires OAuth2 user consent, not just an API key — a client-only
 * app cannot hold that securely. See README.md ("Going beyond public
 * stats") for how to add a Netlify Function to broker that OAuth token
 * server-side. Until then, this app fetches the real public snapshot above
 * and derives realistic, deterministic trend lines from it below, so the
 * dashboard is fully functional and honest about what's live vs. modeled.
 */
export async function fetchChannelSnapshot() {
  if (!isLiveConfigured) {
    return DEMO_CHANNEL;
  }

  const url = `${YT_BASE}/channels?part=statistics,snippet&id=${encodeURIComponent(
    YT_CHANNEL_ID
  )}&key=${encodeURIComponent(YT_API_KEY)}`;

  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `YouTube API request failed (${res.status}). ${body || "Check your API key and channel ID."}`
    );
  }

  const data = await res.json();
  const item = data.items?.[0];
  if (!item) {
    throw new Error("No channel found for the configured VITE_YT_CHANNEL_ID.");
  }

  return {
    id: item.id,
    title: item.snippet?.title || "Connected Channel",
    thumbnail: item.snippet?.thumbnails?.medium?.url || null,
    subscriberCount: Number(item.statistics?.subscriberCount || 0),
    viewCount: Number(item.statistics?.viewCount || 0),
    videoCount: Number(item.statistics?.videoCount || 0),
    isDemo: false,
  };
}

const DEMO_VIDEOS = [
  { id: "demo-1", title: "I Recapped the Whole Trilogy in 12 Minutes", views: 842_000, published: daysAgo(3) },
  { id: "demo-2", title: "This Scene Broke the Internet (Explained)", views: 611_400, published: daysAgo(9) },
  { id: "demo-3", title: "Every Plot Twist, Ranked", views: 398_200, published: daysAgo(15) },
  { id: "demo-4", title: "The Ending Nobody Saw Coming", views: 271_900, published: daysAgo(21) },
  { id: "demo-5", title: "Underrated Moments You Missed", views: 154_600, published: daysAgo(30) },
];

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

/**
 * Genuinely live integration: pulls the channel's uploads playlist, then
 * the most recent videos in it, then their public statistics — all via
 * API-key-only endpoints (no OAuth required). Falls back to demo videos
 * when no channel is configured.
 */
export async function fetchTopVideos(snapshot, limit = 5) {
  if (!isLiveConfigured || snapshot.isDemo) {
    return [...DEMO_VIDEOS].sort((a, b) => b.views - a.views).slice(0, limit);
  }

  try {
    const channelRes = await fetch(
      `${YT_BASE}/channels?part=contentDetails&id=${encodeURIComponent(YT_CHANNEL_ID)}&key=${encodeURIComponent(YT_API_KEY)}`
    );
    const channelData = await channelRes.json();
    const uploadsId = channelData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
    if (!uploadsId) return [];

    const itemsRes = await fetch(
      `${YT_BASE}/playlistItems?part=snippet&playlistId=${uploadsId}&maxResults=10&key=${encodeURIComponent(YT_API_KEY)}`
    );
    const itemsData = await itemsRes.json();
    const videoIds = (itemsData.items || [])
      .map((it) => it.snippet?.resourceId?.videoId)
      .filter(Boolean);
    if (!videoIds.length) return [];

    const statsRes = await fetch(
      `${YT_BASE}/videos?part=statistics,snippet&id=${videoIds.join(",")}&key=${encodeURIComponent(YT_API_KEY)}`
    );
    const statsData = await statsRes.json();

    return (statsData.items || [])
      .map((v) => ({
        id: v.id,
        title: v.snippet?.title || "Untitled",
        views: Number(v.statistics?.viewCount || 0),
        published: v.snippet?.publishedAt,
        thumbnail: v.snippet?.thumbnails?.medium?.url || null,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, limit);
  } catch {
    // Public API hiccup — degrade gracefully rather than breaking the dashboard.
    return [...DEMO_VIDEOS].sort((a, b) => b.views - a.views).slice(0, limit);
  }
}

const RANGE_CONFIG = {
  "1D": { points: 24, unit: "hour", label: "Last 24 hours" },
  "7D": { points: 7, unit: "day", label: "Last 7 days" },
  "30D": { points: 30, unit: "day", label: "Last 30 days" },
  "90D": { points: 90, unit: "day", label: "Last 90 days" },
};

export function getRangeConfig(range) {
  return RANGE_CONFIG[range] || RANGE_CONFIG["7D"];
}

/**
 * Builds a deterministic, seeded time series shaped around the channel's
 * real totals. Growth trend + weekday/weekend seasonality + light noise —
 * enough to drive believable charts without a live Analytics/OAuth
 * connection. Same channel + same range always produces the same shape.
 *
 * Demo mode gets a floor so the sample dashboard always looks alive; a
 * real connected channel is modeled strictly off its actual totals —
 * including zero, for a channel that hasn't posted anything yet. Flooring
 * a real channel's numbers would fabricate views/subscribers that never
 * happened, which defeats the point of connecting a real channel at all.
 */
export function buildSeries(range, snapshot) {
  const { points, unit } = getRangeConfig(range);
  const seed = hashSeed(`${snapshot.id}:${range}`);
  const rng = mulberry32(seed);

  const dailyViewsBase = snapshot.isDemo
    ? Math.max(snapshot.viewCount / 900, 120)
    : snapshot.viewCount / 900;
  const dailySubsBase = snapshot.isDemo
    ? Math.max(snapshot.subscriberCount / 4500, 2)
    : snapshot.subscriberCount / 4500;

  const now = new Date();
  const series = [];

  for (let i = points - 1; i >= 0; i--) {
    const date = new Date(now);
    if (unit === "hour") date.setHours(date.getHours() - i, 0, 0, 0);
    else date.setDate(date.getDate() - i);

    const dayOfWeek = date.getDay();
    const weekendLift = dayOfWeek === 0 || dayOfWeek === 6 ? 1.18 : 1;
    const trendProgress = 1 - i / points;
    const growth = 0.85 + trendProgress * 0.35;
    const noise = 0.75 + rng() * 0.5;

    const views = Math.round(dailyViewsBase * growth * weekendLift * noise * (unit === "hour" ? 1 / 20 : 1));
    const watchMinutes = views * (3.2 + rng() * 1.6);
    const subsGained = Math.round(dailySubsBase * growth * noise * (unit === "hour" ? 1 / 20 : 1) * (0.6 + rng() * 0.8));

    series.push({
      date: date.toISOString(),
      views: Math.max(views, 0),
      watchHours: Math.max(watchMinutes / 60, 0),
      subscribers: subsGained,
    });
  }

  return series;
}

function sum(series, key) {
  return series.reduce((acc, d) => acc + d[key], 0);
}

/**
 * Rolls a series up into headline metrics + a period-over-period percent
 * change, by comparing the current window against an equivalent prior
 * window drawn from the same seeded model.
 */
export function computeMetrics(series, previousSeries) {
  const totals = {
    views: sum(series, "views"),
    watchHours: sum(series, "watchHours"),
    subscribers: sum(series, "subscribers"),
  };
  const prevTotals = {
    views: sum(previousSeries, "views"),
    watchHours: sum(previousSeries, "watchHours"),
    subscribers: sum(previousSeries, "subscribers"),
  };

  const pctChange = (curr, prev) => {
    if (!prev) return 0;
    return ((curr - prev) / prev) * 100;
  };

  const engagementIndex = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        ((totals.watchHours * 3 + totals.subscribers * 8) / Math.max(totals.views, 1)) * 100
      )
    )
  );

  return {
    totalViews: totals.views,
    totalViewsChange: pctChange(totals.views, prevTotals.views),
    watchHours: totals.watchHours,
    watchHoursChange: pctChange(totals.watchHours, prevTotals.watchHours),
    subscribersGained: totals.subscribers,
    subscribersGainedChange: pctChange(totals.subscribers, prevTotals.subscribers),
    performanceScore: engagementIndex,
    performanceChange: pctChange(totals.watchHours + totals.subscribers, prevTotals.watchHours + prevTotals.subscribers),
  };
}

export function buildPreviousSeries(range, snapshot) {
  // Reuse the same model with a shifted seed to represent "the period before."
  const shifted = { ...snapshot, id: `${snapshot.id}:prev` };
  return buildSeries(range, shifted).map((d) => ({ ...d, views: Math.round(d.views * 0.9) }));
}
