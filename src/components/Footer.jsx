export default function Footer() {
  return (
    <footer className="mx-auto mt-16 max-w-7xl border-t border-white/[0.06] px-5 py-8 md:px-8">
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-faint">
          Kratos<span className="text-ink-muted">Tech</span> &middot; Every Frame. Full Power.
        </p>
        <p className="text-[11px] text-ink-faint">
          Built with React, Tailwind &amp; Recharts — deployed on Netlify.
        </p>
      </div>
    </footer>
  );
}
