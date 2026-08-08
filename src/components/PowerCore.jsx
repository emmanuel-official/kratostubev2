import { motion, useAnimation } from "framer-motion";
import { useEffect } from "react";
import { Zap, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { formatPercent } from "../lib/format";

const SIZE = 108;
const STROKE = 9;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function PowerCore({ score, change, index = 0 }) {
  const controls = useAnimation();
  const positive = change >= 0;

  useEffect(() => {
    controls.start({
      strokeDashoffset: CIRCUMFERENCE * (1 - score / 100),
      transition: { duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.2 },
    });
  }, [score, controls]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className="glass-panel group relative overflow-hidden p-5"
    >
      <div
        className="pointer-events-none absolute -left-8 -bottom-10 h-36 w-36 rounded-full bg-violet opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-25"
        aria-hidden
      />

      <div className="relative flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03]">
          <Zap size={16} className="text-gold" />
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
          Estimated Performance
        </span>
      </div>

      <div className="relative mt-3 flex items-center gap-5">
        <div className="relative h-[108px] w-[108px] shrink-0">
          <svg width={SIZE} height={SIZE} className="-rotate-90">
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth={STROKE}
              fill="none"
            />
            <defs>
              <linearGradient id="core-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#22D3EE" />
              </linearGradient>
            </defs>
            <motion.circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              stroke="url(#core-gradient)"
              strokeWidth={STROKE}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={CIRCUMFERENCE}
              initial={{ strokeDashoffset: CIRCUMFERENCE }}
              animate={controls}
              className="animate-pulseGlow"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-2xl font-bold text-ink">{Math.round(score)}</span>
            <span className="font-mono text-[9px] uppercase tracking-wider text-ink-faint">
              power idx
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs leading-relaxed text-ink-muted">
            Composite of watch time depth and subscriber conversion for the
            selected window.
          </p>
          <div
            className={`flex w-fit items-center gap-1 font-mono text-xs font-medium ${
              positive ? "text-cyan-soft" : "text-ember"
            }`}
          >
            {positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {formatPercent(change)}
            <span className="text-ink-faint">vs prior</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
