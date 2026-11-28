"use client";

import { memo } from "react";
import { CountUp } from "@/components/kreku/count-up";
import { WidgetShell } from "@/features/dashboard/widget-shell";
import { CHART_COLORS } from "@/lib/constants";
import { useLatestMetrics } from "@/store/metrics-store";
import type { MetricsSample } from "@/types";

interface GaugeWidgetProps {
  title: string;
  metric: keyof Pick<MetricsSample, "ram" | "gpu" | "temperature" | "aiLoad">;
  unit?: string;
  max?: number;
  /** The arc turns amber at or above this value; below it the gauge stays silver. */
  warnAt?: number;
}

// 270° dial opening at the bottom, drawn in a 100×100 box.
const START = 135;
const SWEEP = 270;
const R = 40;
const C = 2 * Math.PI * R;
const TICKS = Array.from({ length: 28 }, (_, i) => START + (SWEEP / 27) * i);

const polar = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return [50 + r * Math.cos(a), 50 + r * Math.sin(a)] as const;
};

/** Instrument dial for a single metric (RAM, GPU, temperature, AI load). */
function GaugeWidgetImpl({ title, metric, unit = "%", max = 100, warnAt }: GaugeWidgetProps) {
  const value = useLatestMetrics()[metric];
  const fraction = Math.min(1, Math.max(0, value / max));
  const warn = warnAt !== undefined && value >= warnAt;
  const color = warn ? CHART_COLORS.warning : CHART_COLORS.primary;
  const arc = (SWEEP / 360) * C;

  return (
    <WidgetShell title={title} source="simulated">
      <div className="relative flex h-full items-center justify-center">
        <svg viewBox="0 0 100 100" className="h-full max-h-full w-full max-w-full" aria-hidden>
          {/* engraved tick ring */}
          {TICKS.map((deg, i) => {
            const [x1, y1] = polar(deg, 47);
            const [x2, y2] = polar(deg, i % 9 === 0 ? 43.5 : 45);
            const lit = i / (TICKS.length - 1) <= fraction;
            return (
              <line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={lit ? color : "rgba(255,255,255,0.14)"}
                strokeOpacity={lit ? 0.7 : 1}
                strokeWidth={0.6}
                strokeLinecap="round"
              />
            );
          })}
          {/* track */}
          <circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth={1.6}
            strokeDasharray={`${arc} ${C}`}
            transform={`rotate(${START} 50 50)`}
            strokeLinecap="round"
          />
          {/* value */}
          <circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke={color}
            strokeWidth={1.6}
            strokeDasharray={`${arc * fraction} ${C}`}
            transform={`rotate(${START} 50 50)`}
            strokeLinecap="round"
            className="transition-[stroke-dasharray,stroke] duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <CountUp
            value={value}
            format={(v) => String(v)}
            className="font-display text-[clamp(1.25rem,2.2vw,1.9rem)] leading-none font-light tracking-tight tabular-nums text-paper"
          />
          <span className="meta-label mt-1">{unit === "%" ? "percent" : unit}</span>
        </div>
      </div>
    </WidgetShell>
  );
}

export const GaugeWidget = memo(GaugeWidgetImpl);
