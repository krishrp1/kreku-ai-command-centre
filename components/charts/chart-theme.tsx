"use client";

import type { TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";

export const CHART_AXIS_PROPS = {
  stroke: "rgba(255,255,255,0.18)",
  tick: { fill: "rgba(191,195,199,0.55)", fontSize: 9, fontFamily: "var(--font-mono)" },
  tickLine: false,
  axisLine: false,
} as const;

/** Hairline grid, like the ruling on an instrument face. */
export const CHART_GRID_PROPS = {
  stroke: "rgba(255,255,255,0.05)",
  strokeDasharray: "2 4",
  vertical: false,
} as const;

/** Tooltip cursor: a single hairline. */
export const CHART_CURSOR = { stroke: "rgba(255,255,255,0.22)", strokeWidth: 1 } as const;

/** Glass tooltip shared by all recharts instances. */
export function KrekuTooltip({
  active,
  payload,
  label,
}: TooltipContentProps<ValueType, NameType>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-lg px-3 py-2 font-mono text-[11px]">
      {label !== undefined && (
        <p className="mb-1 text-[10px] tracking-wider text-muted-foreground">{label}</p>
      )}
      {payload.map((entry, index) => (
        <p key={`${entry.name}-${index}`} className="flex items-center gap-2 text-foreground tabular-nums">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: entry.color }}
            aria-hidden
          />
          {entry.name}: {typeof entry.value === "number" ? Math.round(entry.value) : entry.value}
        </p>
      ))}
    </div>
  );
}

/** Reusable <defs> gradient for area fills. */
export function AreaGradient({ id, color }: { id: string; color: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={color} stopOpacity={0.18} />
        <stop offset="70%" stopColor={color} stopOpacity={0.03} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </linearGradient>
    </defs>
  );
}
