import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area } from "recharts";
import { formatPercent } from "../lib/format";

export default function MetricCard({
  icon: Icon,
  label,
  value,
  change,
  sparkline,
  sparkKey = "value",
  accent = "violet",
  index = 0,
}) {
  const positive = change >= 0;
  const accentColor = accent === "cyan" ? "#22D3EE" : accent === "gold" ? "#F5B942" : "#8B5CF6";

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className="glass-panel group relative overflow-hidden p-5"
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-30"
        style={{ background: accentColor }}
        aria-hidden
      />

      <div className="relative flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] transition-colors duration-300 group-hover:border-white/20"
          >
            <Icon size={16} style={{ color: accentColor }} />
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
            {label}
          </span>
        </div>
      </div>

      <div className="relative mt-4 flex items-end justify-between gap-3">
        <div>
          <div className="font-display text-3xl font-semibold tabular-nums text-ink">
            {value}
          </div>
          <div
            className={`mt-1.5 flex items-center gap-1 font-mono text-xs font-medium ${
              positive ? "text-cyan-soft" : "text-ember"
            }`}
          >
            {positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {formatPercent(change)}
            <span className="text-ink-faint">vs prior period</span>
          </div>
        </div>

        {sparkline && sparkline.length > 1 && (
          <div className="h-12 w-24 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparkline}>
                <defs>
                  <linearGradient id={`spark-${label}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={accentColor} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={accentColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey={sparkKey}
                  stroke={accentColor}
                  strokeWidth={2}
                  fill={`url(#spark-${label})`}
                  isAnimationActive
                  animationDuration={700}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </motion.div>
  );
}
