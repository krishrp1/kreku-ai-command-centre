"use client";

import { memo, useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AreaGradient,
  CHART_AXIS_PROPS,
  CHART_CURSOR,
  CHART_GRID_PROPS,
  KrekuTooltip,
} from "@/components/charts/chart-theme";
import { CountUp } from "@/components/kreku/count-up";
import { WidgetShell } from "@/features/dashboard/widget-shell";
import { CHART_COLORS } from "@/lib/constants";
import { useMetricsStore } from "@/store/metrics-store";
import { formatClock, formatPercent } from "@/utils/format";

function CpuWidgetImpl() {
  const history = useMetricsStore((s) => s.history);
  const data = useMemo(
    () => history.map((sample) => ({ time: formatClock(sample.timestamp), cpu: sample.cpu })),
    [history],
  );
  const current = history[history.length - 1].cpu;

  return (
    <WidgetShell
      title="CPU Usage"
      source="simulated"
      action={
        <CountUp
          value={current}
          format={formatPercent}
          className="font-display text-xl font-light tracking-tight text-paper tabular-nums"
        />
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -26 }}>
          <AreaGradient id="cpu-fill" color={CHART_COLORS.primary} />
          <CartesianGrid {...CHART_GRID_PROPS} />
          <XAxis dataKey="time" {...CHART_AXIS_PROPS} interval="preserveStartEnd" minTickGap={48} />
          <YAxis domain={[0, 100]} {...CHART_AXIS_PROPS} />
          <Tooltip content={KrekuTooltip} cursor={CHART_CURSOR} />
          <Area
            type="monotone"
            dataKey="cpu"
            name="CPU"
            stroke={CHART_COLORS.primary}
            strokeWidth={1.25}
            fill="url(#cpu-fill)"
            isAnimationActive={false}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </WidgetShell>
  );
}

export const CpuWidget = memo(CpuWidgetImpl);
