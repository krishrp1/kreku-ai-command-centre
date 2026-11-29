import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// No nonce/proxy infra in this app, so this follows the Next.js docs'
// "Without Nonces" baseline CSP rather than the stricter nonce-based one —
// 'unsafe-inline' is required because Next injects inline hydration scripts
// and the app has no proxy to stamp a per-request nonce onto them.
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""};
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:;
  font-src 'self';
  connect-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  upgrade-insecure-requests;
`
  .replace(/\s{2,}/g, " ")
  .trim();

// Developer View: on in `next dev`; in builds only when NEXT_PUBLIC_DEV_VIEW is "true"
// (everything) or "public" (the live site: security controls and findings left out).
const devViewMode = process.env.NEXT_PUBLIC_DEV_VIEW;
const devViewOn =
  devViewMode === "true" ||
  devViewMode === "public" ||
  (process.env.NODE_ENV !== "production" && devViewMode !== "false");
const devViewAliases: Record<string, string> = !devViewOn
  ? { "@/dev-view/mount": "./dev-view/disabled.tsx", "@/dev-view/header-button": "./dev-view/disabled.tsx" }
  : devViewMode === "public"
    ? { "@/dev-view/architecture.json": "./dev-view/architecture.public.json" }
    : {};

const nextConfig: NextConfig = {
  // Developer View (docs/DEVELOPER_VIEW.md): the flag is always defined, and when the
  // view is off its two entry points resolve to a stub that renders nothing, so
  // production builds contain none of its code or data.
  env: { NEXT_PUBLIC_DEV_VIEW: process.env.NEXT_PUBLIC_DEV_VIEW ?? "" },
  turbopack: { resolveAlias: devViewAliases },
  // Don't fingerprint the framework/version to clients.
  poweredByHeader: false,
  compiler: {
    removeConsole: isDev ? false : { exclude: ["error", "warn"] },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: cspHeader },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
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
