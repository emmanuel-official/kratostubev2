import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, Clock, UserPlus } from "lucide-react";
import TimeRangeSelector from "../components/TimeRangeSelector";
import MetricCard from "../components/MetricCard";
import PowerCore from "../components/PowerCore";
import ChartPanel from "../components/ChartPanel";
import TrafficSources from "../components/TrafficSources";
import TopVideos from "../components/TopVideos";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { DemoBanner, ErrorBanner } from "../components/StatusBanner";
import { useYoutubeAnalytics } from "../hooks/useYoutubeAnalytics";
import { formatCompact, formatHours } from "../lib/format";

export default function Dashboard() {
  const [range, setRange] = useState("7D");
  const { snapshot, series, metrics, topVideos, loading, error, retry, isLive, analyticsSource } =
    useYoutubeAnalytics(range);

  return (
    <main className="relative mx-auto max-w-7xl px-5 pb-10 pt-8 md:px-8">
      <div className="grid-backdrop pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px]" aria-hidden />

      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="animate-fadeUp">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-violet-soft">
            {snapshot?.title || "Channel"}
          </p>
          <h1 className="mt-1 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            Kratos<span className="power-text">Tube</span>
          </h1>
          <p className="mt-2 max-w-md text-sm text-ink-muted">
            Every view, every second watched, every subscriber — decoded into
            one command center.
          </p>
        </div>
        <div className="animate-fadeUp" style={{ animationDelay: "0.1s" }}>
          <TimeRangeSelector value={range} onChange={setRange} />
        </div>
      </div>

      <div className="mt-8">
        {loading && <LoadingSkeleton />}

        {!loading && error && <ErrorBanner message={error} onRetry={retry} />}

        {!loading && !error && metrics && (
          <>
            {!isLive && <DemoBanner />}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                index={0}
                icon={Eye}
                label="Total Views"
                value={formatCompact(metrics.totalViews)}
                change={metrics.totalViewsChange}
                sparkline={series}
                sparkKey="views"
                accent="violet"
              />
              <MetricCard
                index={1}
                icon={Clock}
                label="Watch Time"
                value={formatHours(metrics.watchHours)}
                change={metrics.watchHoursChange}
                sparkline={series}
                sparkKey="watchHours"
                accent="cyan"
              />
              <MetricCard
                index={2}
                icon={UserPlus}
                label="Subscribers Gained"
                value={`+${formatCompact(metrics.subscribersGained)}`}
                change={metrics.subscribersGainedChange}
                sparkline={series}
                sparkKey="subscribers"
                accent="gold"
              />
              <PowerCore index={3} score={metrics.performanceScore} change={metrics.performanceChange} />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-2"
              >
                <ChartPanel series={series} range={range} source={analyticsSource} />
              </motion.div>
              <div className="flex flex-col gap-6">
                <TrafficSources index={5} />
              </div>
            </div>

            <div className="mt-6">
              <TopVideos videos={topVideos} index={6} />
            </div>
          </>
        )}
      </div>
    </main>
  );
}
