import { motion } from "framer-motion";

const RANGES = ["1D", "7D", "30D", "90D"];

export default function TimeRangeSelector({ value, onChange }) {
  return (
    <div
      role="tablist"
      aria-label="Time range"
      className="glass-panel-sm inline-flex items-center gap-1 p-1"
    >
      {RANGES.map((range) => {
        const active = value === range;
        return (
          <button
            key={range}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(range)}
            className={`relative rounded-sm px-4 py-1.5 font-mono text-xs font-semibold tracking-wide transition-colors duration-200 ${
              active ? "text-void" : "text-ink-muted hover:text-ink"
            }`}
          >
            {active && (
              <motion.span
                layoutId="range-pill"
                className="absolute inset-0 rounded-sm bg-power-gradient"
                transition={{ type: "spring", stiffness: 500, damping: 34 }}
              />
            )}
            <span className="relative">{range}</span>
          </button>
        );
      })}
    </div>
  );
}
