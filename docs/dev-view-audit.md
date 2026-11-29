# Developer View — Phase 1 audit: Kreku AI Command Centre

Commit inspected: `18831d4` (29 Nov 2026). Code was read directly; README used only to cross-check.

## 1. Architectural pattern

**Client-heavy single-page app on Next.js (App Router)** with two stateless Route Handlers. One route (`app/page.tsx`) hosts a client-side view router; nearly everything runs in the browser on simulated data. No database, no auth.

- Evidence: `features/shell/command-centre.tsx` and `features/shell/view-router.tsx` switch views in client state; only `app/api/chat/route.ts` and `app/api/weather/route.ts` run on the server.

## 2. Key folders

| Folder | Responsibility |
|---|---|
| `app/` | Layout, page, error boundaries, the two API routes |
| `features/` | One folder per view: `dashboard` (widgets), `assistant`, `terminal`, `analytics`, `satellite`, `mission`, `files`, `profile`, `settings`, `notifications`, `command-palette`, `boot`, `core` (3D), `background`, `layout`, `shell` |
| `store/` | Zustand stores: `assistant`, `dashboard` (persisted), `metrics`, `system` (persisted) |
| `hooks/` | `use-weather` (TanStack Query), `use-simulated-series`, `use-clock`, `use-sound`, `use-media-query`, `use-motion-safe` |
| `lib/` | `rate-limit.ts` (Upstash + memory fallback), `client-ip.ts`, `weather-codes.ts`, `audio-context.ts`, `constants.ts` |
| `components/` | `kreku/` (glass panel, source badge, count-up, status dot), `ui/` (shadcn on Radix), `charts/`, `cursor/` |

## 3. Entry points and routing

- `app/layout.tsx` → `providers/app-providers.tsx` (TanStack Query client) → `app/page.tsx` → `features/shell/command-centre.tsx` (boot sequence, then shell) → `view-router.tsx` (lazy views).
- `app/error.tsx`, `app/global-error.tsx`, `app/not-found.tsx`.
- No middleware/proxy file.

## 4. State and persistence

- Zustand stores (`store/*.ts`). Persisted to `localStorage` via `zustand/middleware` `persist`: key `kreku-dashboard` (layout, version 2 with migrate reset) and key `kreku-system` (settings).
- `metrics-store` is fed by `use-simulated-series` (simulated telemetry); `assistant-store` holds the chat transcript in memory.
- Server data: weather only, through TanStack Query (`hooks/use-weather.ts`).

## 5. Data storage

`not_applicable` for a database. Browser storage keys as above. Server-side: an in-memory weather cache `Map` per instance in `app/api/weather/route.ts` (10 min TTL, max 2000 entries); Upstash Redis holds rate-limit counters only.

## 6. Auth

`not_applicable`: no accounts, no sessions. Both API routes are public and protected only by per-IP rate limits.

## 7. APIs and external integrations

- `POST /api/chat` (`app/api/chat/route.ts`, `POST`): no key → `200 {offline:true}`; rate limit 5/min per IP → `429`; body validation → `400`; streams `text/plain` from Gemini (`gemini-flash-lite-latest`, max 1024 output tokens, last 20 messages, each ≤ 4000 chars); provider error → `502`. Telemetry string must match `TELEMETRY_PATTERN` before it reaches the system instruction.
- `GET /api/weather` (`GET`): rate limit 20/min per IP → `429`; IP geolocation via ipwho.is, forecast via Open-Meteo, 5 s timeouts, falls back to a default location/forecast.
- Client fallback: `features/assistant/assistant-offline-engine.ts` answers when the API is unavailable (`streamFromApi` in `assistant-api.ts` returns false).
- Env var names: `GEMINI_API_KEY`, `KV_REST_API_URL`, `KV_REST_API_TOKEN`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`.

## 8. Commands

`npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm test` (Vitest: `route.test.ts` ×2, `client-ip.test.ts`, `rate-limit.test.ts`). No CI workflow file. No Playwright.

## 9. UI conventions

Charcoal liquid-glass design: tokens and `.glass`/`.glass-strong` in `app/globals.css`, Geist fonts, shadcn on Radix, `lucide-react`, Framer Motion, React Three Fiber for the core. Already dark, so the Developer View palette sits close to the app's own.

## 10. Risks and unknowns

- Privacy note: `/api/weather` sends the visitor's IP to a third party (ipwho.is) for geolocation. Not disclosed in the UI as far as inspected.
- Rate limiting is per instance when Upstash env vars are missing (logged warning). Production currently has them set (checked earlier in the session).
- Weather cache and memory limiter are per serverless instance.
- No CI workflow: tests only run locally.
- Not inspected in depth: every widget's rendering code, 3D scene internals, shadcn primitives.
