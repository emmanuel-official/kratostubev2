// GET /.netlify/functions/youtube-auth-callback
//
// Google redirects here after consent. Exchanges the authorization code for
// tokens server-side (client secret never touches the browser) and displays
// the refresh token exactly once so the channel owner can paste it into
// Netlify env vars as YT_REFRESH_TOKEN.
import { inferRedirectUri, html, successPage, errorPage } from "./_shared/google.js";

export const handler = async (event) => {
  const { code, state, error } = event.queryStringParameters || {};
  const expectedState = process.env.YT_OAUTH_STATE_SECRET || "kratostube";

  if (error) return html(400, errorPage(`Google returned an error: ${escapeHtml(error)}`));
  if (!code) return html(400, errorPage("Missing authorization code in the callback URL."));
  if (state !== expectedState) {
    return html(
      400,
      errorPage("State parameter mismatch (possible CSRF attempt). Restart the flow from /.netlify/functions/youtube-auth-start.")
    );
  }

  const clientId = process.env.YT_CLIENT_ID;
  const clientSecret = process.env.YT_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return html(500, errorPage("YT_CLIENT_ID / YT_CLIENT_SECRET are not configured on the server."));
  }

  try {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: inferRedirectUri(event),
        grant_type: "authorization_code",
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return html(400, errorPage(escapeHtml(data.error_description || data.error || "Token exchange failed.")));
    }

    if (!data.refresh_token) {
      return html(
        200,
        errorPage(
          "Google didn't return a refresh token — this usually happens when this app was already authorized before. Revoke access at myaccount.google.com/permissions, then restart the flow so Google issues a fresh one."
        )
      );
    }

    return html(200, successPage(data.refresh_token));
  } catch (err) {
    return html(500, errorPage(escapeHtml(err.message || "Unexpected error during token exchange.")));
  }
};

function escapeHtml(str = "") {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
