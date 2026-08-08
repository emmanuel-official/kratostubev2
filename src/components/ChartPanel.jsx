import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { formatCompact, formatDateLabel, formatHours } from "../lib/format";

const TABS = [
  { key: "views", label: "Views", color: "#8B5CF6", type: "area" },
  { key: "watchHours", label: "Watch Time", color: "#22D3EE", type: "area" },
  { key: "subscribers", label: "Subscribers", color: "#F5B942", type: "bar" },
];

function GlassTooltip({ active, payload, label, range, tabKey }) {
  if (!active || !payload?.length) return null;
  const value = payload[0].value;
  const formatted = tabKey === "watchHours" ? formatHours(value) : formatCompact(value);
  return (
    <div className="glass-panel-sm border border-white/10 px-3 py-2">
      <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
        {formatDateLabel(label, range)}
      </p>
      <p className="mt-0.5 font-display text-sm font-semibold text-ink">{formatted}</p>
    </div>
  );
}

export default function ChartPanel({ series, range, source = "modeled" }) {
  const [activeTab, setActiveTab] = useState("views");
  const tab = TABS.find((t) => t.key === activeTab);

  return (
    <div className="glass-panel p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="font-display text-lg font-semibold text-ink">Performance Trend</h3>
            <span
              className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                source === "live"
                  ? "border-cyan/30 bg-cyan/10 text-cyan-soft"
                  : "border-white/10 bg-white/[0.04] text-ink-faint"
              }`}
            >
              {source === "live" ? "Live analytics" : "Modeled trend"}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-ink-muted">
            {range === "1D" ? "Hourly" : "Daily"} breakdown across the selected window
          </p>
        </div>

        <div role="tablist" aria-label="Metric" className="flex items-center gap-1 rounded-sm border border-white/10 bg-white/[0.03] p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={activeTab === t.key}
              onClick={() => setActiveTab(t.key)}
              className="relative rounded-sm px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide text-ink-muted transition-colors duration-200 data-[active=true]:text-void"
              data-active={activeTab === t.key}
            >
              {activeTab === t.key && (
                <motion.span
                  layoutId="chart-tab-pill"
                  className="absolute inset-0 rounded-sm"
                  style={{ background: t.color }}
                  transition={{ type: "spring", stiffness: 500, damping: 34 }}
                />
              )}
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 h-72 w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab + range}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="h-full w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              {tab.type === "bar" ? (
                <BarChart data={series} margin={{ left: -20, right: 8, top: 8 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v) => formatDateLabel(v, range)}
                    tick={{ fill: "#5C5F72", fontSize: 11, fontFamily: "JetBrains Mono" }}
                    axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                    tickLine={false}
                    minTickGap={24}
                  />
                  <YAxis
                    tick={{ fill: "#5C5F72", fontSize: 11, fontFamily: "JetBrains Mono" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={formatCompact}
                    width={44}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(255,255,255,0.04)" }}
                    content={<GlassTooltip range={range} tabKey={activeTab} />}
                  />
                  <Bar dataKey={activeTab} fill={tab.color} radius={[3, 3, 0, 0]} animationDuration={700} />
                </BarChart>
              ) : (
                <AreaChart data={series} margin={{ left: -20, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={tab.color} stopOpacity={0.45} />
                      <stop offset="100%" stopColor={tab.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v) => formatDateLabel(v, range)}
                    tick={{ fill: "#5C5F72", fontSize: 11, fontFamily: "JetBrains Mono" }}
                    axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                    tickLine={false}
                    minTickGap={24}
                  />
                  <YAxis
                    tick={{ fill: "#5C5F72", fontSize: 11, fontFamily: "JetBrains Mono" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={activeTab === "watchHours" ? formatHours : formatCompact}
                    width={44}
                  />
                  <Tooltip
                    cursor={{ stroke: tab.color, strokeWidth: 1, strokeDasharray: "3 3" }}
                    content={<GlassTooltip range={range} tabKey={activeTab} />}
                  />
                  <Area
                    type="monotone"
                    dataKey={activeTab}
                    stroke={tab.color}
                    strokeWidth={2.5}
                    fill="url(#area-fill)"
                    animationDuration={700}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
