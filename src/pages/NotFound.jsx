import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-5 pb-24 pt-32 text-center">
      <p className="font-mono text-sm text-violet-soft">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-ink">
        This frame doesn't exist.
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        The page you're looking for isn't part of KratosTube.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-sm bg-power-gradient px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wide text-void transition-transform duration-200 hover:scale-105"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
