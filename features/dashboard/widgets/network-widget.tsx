"use client";

import { memo, useMemo } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CHART_AXIS_PROPS,
  CHART_CURSOR,
  CHART_GRID_PROPS,
  KrekuTooltip,
} from "@/components/charts/chart-theme";
import { WidgetShell } from "@/features/dashboard/widget-shell";
import { CHART_COLORS } from "@/lib/constants";
import { useMetricsStore } from "@/store/metrics-store";
import { formatClock } from "@/utils/format";

function NetworkWidgetImpl() {
  const history = useMetricsStore((s) => s.history);
  const data = useMemo(
    () =>
      history.map((sample) => ({
        time: formatClock(sample.timestamp),
        down: sample.networkDown,
        up: sample.networkUp,
      })),
    [history],
  );

  return (
    <WidgetShell title="Network · MB/s" source="simulated">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -26 }}>
          <CartesianGrid {...CHART_GRID_PROPS} />
          <XAxis dataKey="time" {...CHART_AXIS_PROPS} interval="preserveStartEnd" minTickGap={48} />
          <YAxis {...CHART_AXIS_PROPS} />
          <Tooltip content={KrekuTooltip} cursor={CHART_CURSOR} />
          <Legend
            wrapperStyle={{ fontSize: 9, fontFamily: "var(--font-mono)", letterSpacing: "0.12em", color: "#8a8f95" }}
            iconType="plainline"
            iconSize={12}
          />
          <Line
            type="monotone"
            dataKey="down"
            name="Down"
            stroke={CHART_COLORS.primary}
            strokeWidth={1.25}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="up"
            name="Up"
            stroke={CHART_COLORS.tertiary}
            strokeWidth={1.25}
            strokeDasharray="3 3"
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </WidgetShell>
  );
}

export const NetworkWidget = memo(NetworkWidgetImpl);
