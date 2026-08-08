import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, KeyRound, ShieldCheck, LineChart, ExternalLink } from "lucide-react";
import { YT_API_KEY, YT_CHANNEL_ID, isLiveConfigured } from "../services/config";
import { probeLiveAnalytics } from "../services/liveAnalytics";

function maskKey(key) {
  if (!key) return null;
  if (key.length <= 8) return "••••••••";
  return `${key.slice(0, 4)}••••••••${key.slice(-4)}`;
}

function StatusRow({ label, present, value }) {
  return (
    <div className="flex items-center justify-between border-b border-white/[0.06] py-3.5 last:border-0">
      <div>
        <p className="font-mono text-xs uppercase tracking-wide text-ink-muted">{label}</p>
        {present && value && (
          <p className="mt-0.5 font-mono text-xs text-ink-faint">{value}</p>
        )}
      </div>
      {present ? (
        <span className="flex items-center gap-1.5 text-xs font-medium text-cyan-soft">
          <CheckCircle2 size={15} /> Set
        </span>
      ) : (
        <span className="flex items-center gap-1.5 text-xs font-medium text-ink-faint">
          <XCircle size={15} /> Missing
        </span>
      )}
    </div>
  );
}

export default function Settings() {
  const [analyticsStatus, setAnalyticsStatus] = useState("checking");

  useEffect(() => {
    let cancelled = false;
    probeLiveAnalytics().then(({ configured, connected }) => {
      if (cancelled) return;
      if (!configured) setAnalyticsStatus("unreachable");
      else setAnalyticsStatus(connected ? "connected" : "misconfigured");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="relative mx-auto max-w-3xl px-5 pb-16 pt-8 md:px-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-violet-soft">
          Connection
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink">
          Channel <span className="power-text">Data Source</span>
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          KratosTube reads credentials from environment variables at build
          time — there's no login form or key entry here by design, so
          nothing sensitive ever passes through the browser session.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.08 }}
        className="glass-panel mt-6 p-5"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03]">
            <ShieldCheck size={16} className={isLiveConfigured ? "text-cyan" : "text-gold"} />
          </span>
          <div>
            <h2 className="font-display text-sm font-semibold text-ink">
              {isLiveConfigured ? "Connected to a live channel" : "Running in demo mode"}
            </h2>
            <p className="text-[11px] text-ink-faint">
              {isLiveConfigured
                ? "Public stats are pulled live from the YouTube Data API."
                : "No credentials detected — showing simulated data instead."}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <StatusRow label="VITE_YT_API_KEY" present={Boolean(YT_API_KEY)} value={maskKey(YT_API_KEY)} />
          <StatusRow label="VITE_YT_CHANNEL_ID" present={Boolean(YT_CHANNEL_ID)} value={YT_CHANNEL_ID || null} />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.12 }}
        className="glass-panel mt-6 p-5"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03]">
            <LineChart
              size={16}
              className={analyticsStatus === "connected" ? "text-cyan" : "text-ink-faint"}
            />
          </span>
          <div>
            <h2 className="font-display text-sm font-semibold text-ink">
              {analyticsStatus === "connected" && "Real Analytics API connected"}
              {analyticsStatus === "misconfigured" && "Analytics connection needs attention"}
              {analyticsStatus === "unreachable" && "Real Analytics API not connected"}
              {analyticsStatus === "checking" && "Checking analytics connection…"}
            </h2>
            <p className="text-[11px] text-ink-faint">
              {analyticsStatus === "connected" &&
                "Trend charts (7D/30D/90D) are pulling real day-by-day data via OAuth."}
              {analyticsStatus === "misconfigured" &&
                "Credentials are set but the token exchange is failing — check YT_REFRESH_TOKEN."}
              {analyticsStatus === "unreachable" &&
                "Trend charts are using modeled data. Optional — see below to connect the real thing."}
              {analyticsStatus === "checking" && "Reaching out to /.netlify/functions/youtube-analytics…"}
            </p>
          </div>
        </div>

        {analyticsStatus !== "connected" && analyticsStatus !== "checking" && (
          <a
            href="/.netlify/functions/youtube-auth-start"
            className="mt-4 inline-flex items-center gap-1.5 rounded-sm bg-power-gradient px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wide text-void transition-transform duration-200 hover:scale-105"
          >
            Connect real analytics <ExternalLink size={13} />
          </a>
        )}
        <p className="mt-3 text-xs text-ink-faint">
          This is a one-time, channel-owner step run directly against your
          deployed site (it won't work on <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[11px]">localhost</code>{" "}
          unless you're running <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[11px]">netlify dev</code>).
          Full walkthrough in README.md.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.16 }}
        className="glass-panel mt-6 p-5"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03]">
            <KeyRound size={16} className="text-violet" />
          </span>
          <h2 className="font-display text-sm font-semibold text-ink">Set it up</h2>
        </div>

        <ol className="mt-4 space-y-3 text-sm text-ink-muted">
          <li>
            <span className="font-display font-semibold text-ink">1. Local dev —</span>{" "}
            copy <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-violet-soft">.env.example</code>{" "}
            to <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-violet-soft">.env</code> and
            fill in your values, then restart{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-violet-soft">npm run dev</code>.
          </li>
          <li>
            <span className="font-display font-semibold text-ink">2. Netlify —</span>{" "}
            add the same two variables under Site configuration → Environment
            variables, then trigger a new deploy.
          </li>
          <li>
            <span className="font-display font-semibold text-ink">3. Restart required —</span>{" "}
            Vite bakes env vars in at build time, so changes need a rebuild,
            not just a page refresh.
          </li>
        </ol>
        <p className="mt-4 text-xs text-ink-faint">
          Full details on connecting the real, OAuth-gated YouTube Analytics
          API for day-by-day trend data are in the project's README.md.
        </p>
      </motion.div>
    </main>
  );
}
