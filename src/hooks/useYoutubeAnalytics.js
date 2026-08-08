import { useEffect, useMemo, useState, useCallback } from "react";
import {
  fetchChannelSnapshot,
  fetchTopVideos,
  buildSeries,
  buildPreviousSeries,
  computeMetrics,
} from "../services/youtubeApi";
import { fetchLiveWindow } from "../services/liveAnalytics";
import { isLiveConfigured } from "../services/config";

export function useYoutubeAnalytics(range) {
  const [snapshot, setSnapshot] = useState(null);
  const [topVideos, setTopVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Load the channel snapshot once on mount (and on manual retry) — this is
  // the piece that talks to the real YouTube Data API when credentials are
  // present in the environment, with no manual re-entry required.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchChannelSnapshot()
      .then(async (data) => {
        if (cancelled) return;
        setSnapshot(data);
        const videos = await fetchTopVideos(data).catch(() => []);
        if (!cancelled) setTopVideos(videos);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load channel data.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Modeled fallback — always computed so it's instantly available if the
  // live Analytics API call below fails or isn't configured.
  const modeledSeries = useMemo(() => {
    if (!snapshot) return [];
    return buildSeries(range, snapshot);
  }, [snapshot, range]);

  const modeledPreviousSeries = useMemo(() => {
    if (!snapshot) return [];
    return buildPreviousSeries(range, snapshot);
  }, [snapshot, range]);

  // Attempt the real, OAuth-backed YouTube Analytics API (via Netlify
  // Functions) on top of the modeled baseline. Silently falls back —
  // this should never surface as a user-facing error, since modeled data
  // is always a valid, clearly-labeled result on its own.
  const [liveData, setLiveData] = useState(null);
  const [analyticsSource, setAnalyticsSource] = useState("modeled");

  useEffect(() => {
    let cancelled = false;
    setLiveData(null);
    setAnalyticsSource("modeled");

    if (!snapshot || snapshot.isDemo) return undefined;

    fetchLiveWindow(range)
      .then((result) => {
        if (!cancelled && result.series.length) {
          setLiveData(result);
          setAnalyticsSource("live");
        }
      })
      .catch(() => {
        // Not configured, not deployed with `netlify dev`, or the API
        // call failed for some other reason — modeled data already covers it.
      });

    return () => {
      cancelled = true;
    };
  }, [snapshot, range]);

  const series = analyticsSource === "live" && liveData ? liveData.series : modeledSeries;
  const previousSeries =
    analyticsSource === "live" && liveData ? liveData.previousSeries : modeledPreviousSeries;

  const metrics = useMemo(() => {
    if (!series.length) return null;
    return computeMetrics(series, previousSeries);
  }, [series, previousSeries]);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);

  return {
    snapshot,
    series,
    metrics,
    topVideos,
    loading,
    error,
    retry,
    isLive: isLiveConfigured,
    analyticsSource,
  };
}
