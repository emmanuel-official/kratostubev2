import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Compass } from "lucide-react";

const SOURCES = [
  { name: "Suggested", value: 38, color: "#8B5CF6" },
  { name: "Search", value: 27, color: "#22D3EE" },
  { name: "Browse", value: 19, color: "#F5B942" },
  { name: "External", value: 10, color: "#FB7185" },
  { name: "Direct", value: 6, color: "#5C5F72" },
];

function SourceTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="glass-panel-sm border border-white/10 px-3 py-2">
      <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">{d.name}</p>
      <p className="mt-0.5 font-display text-sm font-semibold text-ink">{d.value}%</p>
    </div>
  );
}

export default function TrafficSources({ index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel p-5 md:p-6"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03]">
          <Compass size={16} className="text-cyan" />
        </span>
        <div>
          <h3 className="font-display text-sm font-semibold text-ink">Traffic Sources</h3>
          <p className="text-[11px] text-ink-faint">Where views are coming from</p>
        </div>
      </div>

      <div className="mt-2 h-40 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={SOURCES}
              dataKey="value"
              nameKey="name"
              innerRadius={44}
              outerRadius={64}
              paddingAngle={3}
              animationDuration={800}
              stroke="none"
            >
              {SOURCES.map((s) => (
                <Cell key={s.name} fill={s.color} />
              ))}
            </Pie>
            <Tooltip content={<SourceTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="mt-1 space-y-1.5">
        {SOURCES.map((s) => (
          <li key={s.name} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-ink-muted">
              <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
              {s.name}
            </span>
            <span className="font-mono text-ink">{s.value}%</span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
