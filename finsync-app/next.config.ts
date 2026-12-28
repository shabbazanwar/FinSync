import type { NextConfig } from "next";

// 'unsafe-inline' is kept for script-src (the anti-flash theme script in
// layout.tsx, plus Next.js's own hydration scripts) and style-src (Motion
// sets animated values as inline style attributes throughout the app —
// list transitions, chart cards, the theme toggle, loading indicator).
// A stricter nonce-based CSP would need those threaded through per-request,
// which isn't worth the churn here; this still blocks the more common
// attack of loading an attacker-hosted script or stylesheet.
// React's dev-mode debugging tools (Fast Refresh, component stack traces)
// use eval() — never present in production output, so 'unsafe-eval' is only
// added outside production rather than weakening the real deployed CSP.
const isDev = process.env.NODE_ENV !== "production";

const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  devIndicators: false,
  // Lets a phone on the same Wi-Fi or hotspot use `npm run dev`; without this
  // the dev scripts are refused and no button on the page responds.
  allowedDevOrigins: ["192.168.*.*", "172.20.10.*"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: CSP },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
