import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { formatCompact } from "../lib/format";

export default function TopVideos({ videos = [], index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel p-5 md:p-6"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03]">
          <Trophy size={16} className="text-gold" />
        </span>
        <div>
          <h3 className="font-display text-sm font-semibold text-ink">Top Videos</h3>
          <p className="text-[11px] text-ink-faint">Ranked by lifetime views</p>
        </div>
      </div>

      <ul className="mt-4 space-y-1">
        {videos.length === 0 && (
          <li className="py-6 text-center text-xs text-ink-faint">No video data yet.</li>
        )}
        {videos.map((v, i) => (
          <li
            key={v.id}
            className="group flex items-center gap-3 rounded-sm px-2 py-2.5 transition-colors duration-200 hover:bg-white/[0.04]"
          >
            <span className="w-5 shrink-0 text-center font-mono text-xs text-ink-faint">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span
              className="h-9 w-14 shrink-0 rounded-sm bg-power-gradient-soft bg-cover bg-center"
              style={
                v.thumbnail
                  ? { backgroundImage: `url(${v.thumbnail})` }
                  : undefined
              }
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-ink group-hover:text-white">
                {v.title}
              </span>
            </span>
            <span className="shrink-0 font-mono text-xs text-ink-muted">
              {formatCompact(v.views)}
            </span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
