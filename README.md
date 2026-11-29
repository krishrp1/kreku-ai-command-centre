# KREKU — AI Command Centre

A personal AI operating system interface in charcoal liquid glass, built as a flagship frontend portfolio project. Original design — no movie assets, no copied UI.

## Features

- **Boot sequence** — schematic power core, real browser diagnostics, liquid progress bar; skippable with `Esc`
- **Glass backdrop** — slow silver pools of light for the glass to refract, a faint instrument grid, pointer-following light, film grain; pure CSS
- **3D AI core** (React Three Fiber) — a distorted glass sphere with a studio light environment, orbit rings and satellites, pointer parallax, breathing idle; pauses when off screen
- **Draggable dashboard** (react-grid-layout v2) — 13 widgets, each marked live or simulated: CPU/RAM/GPU gauges, network, temperature, AI load, security, live logs, weather, tasks, crypto, music, core; layout persists locally
- **AI assistant** — floating panel + full view, status states, voice waveform. Streams real replies from Gemini (Google AI Studio) when `GEMINI_API_KEY` is set; otherwise falls back to a built-in telemetry-aware offline engine
- **Command palette** — `⌘K` / `Ctrl+K`, keyboard-first navigation, theme switching
- **Terminal** — simulated shell (`help`, `status`, `scan`, `network`, `launch`, …) with history
- **Satellite view** — point-cloud globe with orbit paths and tracked assets
- **Notification centre**, macOS-style dock with magnification, custom cursor, synthesised UI sounds (WebAudio, off by default)
- **Accessibility** — reduced-motion (OS + in-app), high-contrast mode, ARIA labels, keyboard navigation, skip link
- **Theming** — five accent themes (cyan/blue/purple/teal/red), adjustable glass blur

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · Framer Motion · React Three Fiber + drei + postprocessing · Recharts · react-grid-layout v2 · Zustand · TanStack Query · Lucide

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production: `npm run build && npm start`.

Other scripts: `npm run lint`, `npm run typecheck` (`tsc --noEmit`).

## Environment variables

All optional — copy `.env.example` to `.env.local` and fill in what you need; the app works fully with none of them set.

| Variable | Purpose | Without it |
|---|---|---|
| `GEMINI_API_KEY` | Gemini API key ([Google AI Studio](https://aistudio.google.com/apikey)) — powers real, streaming assistant replies. | Assistant falls back to a built-in telemetry-aware offline engine. |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | Upstash Redis (via `vercel integration add upstash/upstash-kv`, or a raw Upstash account using `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` instead) — backs the `/api/chat` and `/api/weather` rate limiters so limits hold across serverless instances. | Rate limiting falls back to an in-memory, per-instance counter — fine for local dev, not real protection in production. |

## Deploy

Zero-config on [Vercel](https://vercel.com) — import the repo and deploy. No environment variables required; set any of the above to enable that feature.

## Architecture

```
app/          routes, global styles, fonts
components/   shared UI (glass panel, charts theme, cursor, shadcn/ui)
features/     feature modules (boot, background, layout, core, dashboard,
              assistant, terminal, command-palette, notifications, …)
hooks/        useClock, useMediaQuery, useMotionSafe, useSound
lib/          constants, utils
providers/    app-level providers (query client, settings effects)
store/        zustand stores (system, metrics, dashboard, assistant)
types/        shared types
utils/        formatters
```

Every view is code-split via `next/dynamic`; heavy 3D chunks load only when opened. Telemetry is a seeded random-walk simulator ticking every 2s.
