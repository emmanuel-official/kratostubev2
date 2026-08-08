import { motion } from "framer-motion";
import { Info, AlertTriangle, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";

export function DemoBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel-sm mb-6 flex flex-wrap items-center gap-2.5 border border-gold/20 bg-gold/5 px-4 py-3"
    >
      <Info size={15} className="shrink-0 text-gold" />
      <p className="text-xs text-ink-muted">
        Showing simulated demo data. Connect a real channel by setting{" "}
        <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[11px] text-gold-soft">
          VITE_YT_API_KEY
        </code>{" "}
        and{" "}
        <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[11px] text-gold-soft">
          VITE_YT_CHANNEL_ID
        </code>
        .
      </p>
      <Link
        to="/settings"
        className="ml-auto shrink-0 font-mono text-[11px] font-semibold uppercase tracking-wide text-gold-soft underline underline-offset-2"
      >
        View setup guide
      </Link>
    </motion.div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel-sm mb-6 flex flex-wrap items-center gap-2.5 border border-ember/25 bg-ember/5 px-4 py-3"
    >
      <AlertTriangle size={15} className="shrink-0 text-ember" />
      <p className="text-xs text-ink-muted">
        <span className="text-ember">Couldn't load channel data.</span> {message}
      </p>
      <button
        onClick={onRetry}
        className="ml-auto flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-ember"
      >
        <RefreshCw size={12} /> Retry
      </button>
    </motion.div>
  );
}
