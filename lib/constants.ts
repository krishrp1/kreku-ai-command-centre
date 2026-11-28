import type { AccentId } from "@/types";

export const ACCENTS: Record<AccentId, { label: string; hex: string }> = {
  cyan: { label: "Electric Cyan", hex: "#6FDCEB" },
  blue: { label: "Ion Blue", hex: "#7FA6F5" },
  purple: { label: "Plasma Purple", hex: "#A99BF2" },
  teal: { label: "Quantum Teal", hex: "#6FD1C3" },
  red: { label: "Crimson Red", hex: "#F08A84" },
};

/**
 * Monochrome instrument palette. Data reads in silver; colour is kept for
 * meaning only (accent for the focus series, warning/success/danger for state).
 */
export const CHART_COLORS = {
  primary: "#F2F2F2",
  secondary: "#BFC3C7",
  tertiary: "#8A8F95",
  quaternary: "#5C6066",
  accent: "#6FDCEB",
  warning: "#E9B266",
  success: "#7FD6A4",
  danger: "#F08A84",
} as const;

/** How often the fake telemetry feed emits a new sample. */
export const METRICS_INTERVAL_MS = 2000;
/** Samples kept for sparkline/area history. */
export const METRICS_HISTORY = 30;

export const BOOT_TOTAL_MS = 3600;

export const APP_NAME = "KREKU";
export const APP_TAGLINE = "AI Command Centre";
