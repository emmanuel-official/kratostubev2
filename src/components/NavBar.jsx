import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Radio, Settings2, Menu, X } from "lucide-react";
import { useState } from "react";

const LINKS = [
  { to: "/", label: "Dashboard" },
  { to: "/settings", label: "Connection" },
];

export default function NavBar({ isLive }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-void/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 md:px-8">
        <a href="/" className="group flex items-center gap-3">
          <span className="relative flex h-9 w-9 items-center justify-center">
            <span className="absolute inset-0 rounded-md bg-power-gradient opacity-90 transition-transform duration-300 group-hover:scale-110" />
            <span
              className="absolute inset-0 rounded-md bg-power-gradient blur-md opacity-60 transition-opacity duration-300 group-hover:opacity-90"
              aria-hidden
            />
            <span className="relative font-display text-lg font-bold text-void">K</span>
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-semibold tracking-wide text-ink">
              Kratos<span className="power-text">Tech</span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-ink-faint">
              analytics engine
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                `relative rounded-sm px-4 py-2 font-body text-sm font-medium transition-colors duration-200 ${
                  isActive ? "text-ink" : "text-ink-muted hover:text-ink"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-2 -bottom-[1px] h-[2px] rounded-full bg-power-gradient"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div
            className={`hidden items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider sm:flex ${
              isLive
                ? "border-cyan/30 bg-cyan/10 text-cyan-soft"
                : "border-gold/25 bg-gold/10 text-gold-soft"
            }`}
          >
            <Radio size={12} className={isLive ? "animate-pulseGlow" : ""} />
            {isLive ? "Live channel" : "Demo mode"}
          </div>

          <NavLink
            to="/settings"
            className="hidden rounded-md border border-white/10 p-2 text-ink-muted transition-all duration-200 hover:border-violet/40 hover:text-ink hover:shadow-glow md:flex"
            aria-label="Connection settings"
          >
            <Settings2 size={16} />
          </NavLink>

          <button
            className="rounded-md border border-white/10 p-2 text-ink-muted md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/[0.07] px-5 py-3 md:hidden">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-sm px-2 py-2.5 font-body text-sm ${
                  isActive ? "text-ink" : "text-ink-muted"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
}
