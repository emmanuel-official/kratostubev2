// Centralised env var access.
// Vite only exposes variables prefixed with VITE_ to client code, and it
// reads them at build time — so on Netlify these must be set in
// Site settings -> Environment variables (not committed to the repo).
export const YT_API_KEY = import.meta.env.VITE_YT_API_KEY || "";
export const YT_CHANNEL_ID = import.meta.env.VITE_YT_CHANNEL_ID || "";

export const isLiveConfigured = Boolean(YT_API_KEY && YT_CHANNEL_ID);
