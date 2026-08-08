// GET /.netlify/functions/youtube-auth-start
//
// One-time, channel-owner-only step: redirects to Google's OAuth consent
// screen requesting read-only YouTube Analytics access. Run this once after
// deploying, complete the consent screen, then copy the refresh token shown
// by youtube-auth-callback into your Netlify env vars. See README.md.
import { ANALYTICS_SCOPE, inferRedirectUri } from "./_shared/google.js";

export const handler = async (event) => {
  const clientId = process.env.YT_CLIENT_ID;
  if (!clientId) {
    return {
      statusCode: 500,
      body: "YT_CLIENT_ID is not configured on the server. Set it in Netlify env vars first.",
    };
  }

  const redirectUri = inferRedirectUri(event);
  const state = process.env.YT_OAUTH_STATE_SECRET || "kratostube";

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    scope: ANALYTICS_SCOPE,
    state,
  });

  return {
    statusCode: 302,
    headers: {
      Location: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
    },
  };
};
