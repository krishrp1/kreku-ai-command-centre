"use client";

import { motion } from "framer-motion";
import {
  BatteryFull,
  Bell,
  Cloud,
  Search,
  Wifi,
} from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { useClock } from "@/hooks/use-clock";
import { useSound } from "@/hooks/use-sound";
import { useWeather } from "@/hooks/use-weather";
import { useLatestMetrics } from "@/store/metrics-store";
import { useSystemStore } from "@/store/system-store";
import { useAssistantStore } from "@/store/assistant-store";
import { StatusDot } from "@/components/kreku/status-dot";
import { cn } from "@/lib/utils";
import { DevViewButton } from "@/dev-view/header-button";

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export function TopBar() {
  const now = useClock();
  const metrics = useLatestMetrics();
  const { data: weather } = useWeather();
  const playSound = useSound();
  const assistantStatus = useAssistantStore((s) => s.status);
  const notifications = useSystemStore((s) => s.notifications);
  const setNotificationsOpen = useSystemStore((s) => s.setNotificationsOpen);
  const notificationsOpen = useSystemStore((s) => s.notificationsOpen);
  const setCommandPaletteOpen = useSystemStore((s) => s.setCommandPaletteOpen);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <motion.header
      className="glass-strong relative z-30 mx-3 mt-3 flex h-14 items-center gap-4 rounded-2xl px-4 holo-border"
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="flex items-center gap-2.5">
        <span aria-hidden className="relative h-5 w-5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff,#bfc3c7_38%,#3a3d41_75%,#101010)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25)]" />
        <span className="font-display text-sm font-semibold tracking-[0.32em] text-paper">
          {APP_NAME}
        </span>
      </span>

      <span aria-hidden className="hidden h-5 w-px bg-white/10 md:block" />

      <div className="hidden items-center gap-2 md:flex">
        <StatusDot tone="success" pulse={false} />
        <span className="meta-label">Systems nominal</span>
      </div>

      <div className="hidden items-center gap-2 lg:flex">
        <StatusDot tone={assistantStatus === "idle" ? "neutral" : "accent"} pulse={assistantStatus !== "idle"} />
        <span className="meta-label">AI {assistantStatus}</span>
      </div>

      <span
        className="hidden rounded-full border border-white/10 px-2 font-mono text-[9px] leading-5 tracking-[0.14em] text-white/45 uppercase xl:inline"
        title="CPU, memory, network, power and security readouts are simulated for demonstration. Weather is live."
      >
        Telemetry · simulated
      </span>

      <button
        type="button"
        onClick={() => {
          playSound("click");
          setCommandPaletteOpen(true);
        }}
        className="relative ml-auto flex h-9 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 text-xs text-muted-foreground transition-colors before:absolute before:-inset-1 before:content-[''] hover:border-white/25 hover:bg-white/[0.06] hover:text-paper"
        aria-label="Open command palette"
      >
        <Search className="h-3.5 w-3.5" aria-hidden />
        <span className="hidden sm:inline">Search</span>
        <kbd className="hidden rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white/50 sm:inline">
          ⌘K
        </kbd>
      </button>

      <div className="hidden items-center gap-1.5 text-muted-foreground md:flex">
        <Cloud className="h-4 w-4" strokeWidth={1.5} aria-hidden />
        <span className={cn("font-mono text-xs tabular-nums", !weather && "opacity-0")}>
          {weather ? `${weather.tempC}°C` : "--°C"}
        </span>
      </div>

      <div
        className="hidden items-center gap-1.5 text-muted-foreground sm:flex"
        title="Simulated power reading"
      >
        <Wifi className="h-4 w-4" strokeWidth={1.5} aria-hidden />
        <BatteryFull className="h-4 w-4" strokeWidth={1.5} aria-hidden />
        <span className="font-mono text-xs tabular-nums">{Math.round(metrics.power)}%</span>
      </div>

      <DevViewButton />

      <button
        type="button"
        onClick={() => {
          playSound("click");
          setNotificationsOpen(!notificationsOpen);
        }}
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-muted-foreground transition-colors before:absolute before:-inset-1 before:content-[''] hover:border-white/25 hover:bg-white/[0.06] hover:text-paper"
        aria-label={`Notifications, ${unread} unread`}
      >
        <Bell className="h-4 w-4" strokeWidth={1.5} aria-hidden />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-paper px-1 font-mono text-[10px] font-medium text-ink">
            {unread}
          </span>
        )}
      </button>

      <div className="flex flex-col items-end leading-tight">
        <span
          className={cn(
            "font-mono text-[13px] text-paper tabular-nums",
            !now && "opacity-0",
          )}
        >
          {now ? timeFormat.format(now) : "00:00:00"}
        </span>
        <span className="hidden font-mono text-[10px] text-muted-foreground sm:block">
          {now ? dateFormat.format(now) : ""}
        </span>
      </div>

      <div
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[linear-gradient(160deg,rgba(255,255,255,0.14),rgba(255,255,255,0.02))] font-display text-xs font-semibold tracking-wider text-paper"
        aria-label="User avatar"
      >
        KP
      </div>
    </motion.header>
  );
}
