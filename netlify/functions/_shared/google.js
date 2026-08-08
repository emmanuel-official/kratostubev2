// Shared helpers for the YouTube Analytics OAuth functions.
// Prefixed folder (_shared) so Netlify's function auto-discovery skips it —
// this is imported by the real functions, not deployed as one itself.

export const ANALYTICS_SCOPE = "https://www.googleapis.com/auth/yt-analytics.readonly";

export function inferRedirectUri(event) {
  if (process.env.YT_OAUTH_REDIRECT_URI) return process.env.YT_OAUTH_REDIRECT_URI;
  const host = event.headers?.host || event.headers?.Host;
  const proto = event.headers?.["x-forwarded-proto"] || "https";
  return `${proto}://${host}/.netlify/functions/youtube-auth-callback`;
}

export async function mintAccessToken({ clientId, clientSecret, refreshToken }) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error_description || data.error || `Token refresh failed (${res.status}).`);
  }
  return data.access_token;
}

export function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    body: JSON.stringify(body),
  };
}

const PAGE_STYLES = `
  body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center;
    background:#07070C; background-image: radial-gradient(circle at 12% -10%, rgba(139,92,246,0.16), transparent 45%),
    radial-gradient(circle at 88% 0%, rgba(34,211,238,0.12), transparent 40%);
    font-family: Inter, system-ui, sans-serif; color:#F4F4F7; padding:24px; }
  .card { max-width: 520px; width:100%; border:1px solid rgba(255,255,255,0.08); background:rgba(16,16,24,0.7);
    border-radius:4px; padding:28px; box-shadow: 0 8px 30px -12px rgba(0,0,0,0.6); }
  h1 { font-size:18px; margin:0 0 12px; background: linear-gradient(135deg,#8B5CF6,#22D3EE);
    -webkit-background-clip:text; background-clip:text; color:transparent; }
  p { font-size:14px; line-height:1.6; color:#9497AB; }
  code, pre { font-family: 'JetBrains Mono', monospace; font-size:12.5px; }
  pre { background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.08); border-radius:4px;
    padding:14px; word-break:break-all; white-space:pre-wrap; color:#67E8F9; }
  button { margin-top:12px; background: linear-gradient(135deg,#8B5CF6,#22D3EE); border:none; color:#07070C;
    font-weight:600; font-size:12px; letter-spacing:0.05em; text-transform:uppercase; padding:10px 18px;
    border-radius:3px; cursor:pointer; }
  .err { color:#FB7185; }
`;

export function html(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "text/html; charset=utf-8" },
    body,
  };
}

export function successPage(refreshToken) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>KratosTube · Connected</title>
  <style>${PAGE_STYLES}</style></head><body>
  <div class="card">
    <h1>Analytics connected</h1>
    <p>Copy this refresh token into your Netlify environment variables as
      <code>YT_REFRESH_TOKEN</code>, then redeploy the site. It will not be shown again —
      if you lose it, revoke access at
      <code>myaccount.google.com/permissions</code> and repeat this flow.</p>
    <pre id="token">${refreshToken}</pre>
    <button onclick="navigator.clipboard.writeText(document.getElementById('token').textContent)">Copy token</button>
  </div>
  </body></html>`;
}

export function errorPage(message) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>KratosTube · Connection error</title>
  <style>${PAGE_STYLES}</style></head><body>
  <div class="card">
    <h1>Couldn't connect analytics</h1>
    <p class="err">${message}</p>
  </div>
  </body></html>`;
}
