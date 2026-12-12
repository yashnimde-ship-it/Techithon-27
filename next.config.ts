import type { NextConfig } from "next";

/**
 * Security headers (D-033, D-035). Applied to every route.
 * Note: camera is allowed for same-origin because /scan uses the device camera.
 */

/**
 * Content-Security-Policy (D-035).
 *
 * CSP_REPORT_ONLY toggles between testing and enforcing:
 *  - true  → sent as `Content-Security-Policy-Report-Only`: the browser logs
 *            violations to the console but blocks nothing. Safe to ship to prod.
 *  - false → sent as `Content-Security-Policy`: actually enforced.
 *
 * Verify in Report-Only mode (watch the console on every page for "Refused"
 * violations) before flipping to false.
 *
 * Why the relaxations:
 *  - script/style 'unsafe-inline': Next App Router inlines its hydration script
 *    and GSAP writes inline styles. A nonce would force dynamic rendering and
 *    break Partial Prerendering (cacheComponents/partialPrefetching), so inline
 *    is the right trade-off here — there is no user-injected HTML sink anyway.
 *  - img-src https:: cover art comes from several Apple/Spotify CDNs; images
 *    can't execute, so a broad image source is low-risk and avoids breakage.
 *  - connect/supabase + wss: Supabase REST and realtime.
 *  - connect to the Apple/Spotify cover CDNs: "Share this story" copies a slide's song cover into
 *    the story image (D-047). Read-only image hosts; nothing is sent to them.
 *  - media https:: iTunes 30-second audio previews.
 */
const CSP_REPORT_ONLY = false;

const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline'",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.mzstatic.com https://i.scdn.co https://*.spotifycdn.com",
  "media-src 'self' https: blob:",
  "frame-src 'self' https://open.spotify.com",
  "worker-src 'self' blob:",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  { key: CSP_REPORT_ONLY ? "Content-Security-Policy-Report-Only" : "Content-Security-Policy", value: csp },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
