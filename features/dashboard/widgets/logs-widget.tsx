"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { WidgetShell } from "@/features/dashboard/widget-shell";
import { useMetricsStore } from "@/store/metrics-store";
import { formatClock } from "@/utils/format";

function LogsWidgetImpl() {
  const activity = useMetricsStore((s) => s.activity);

  return (
    <WidgetShell title="Event Log" source="simulated">
      <ul className="flex h-full flex-col gap-1 overflow-y-auto font-mono text-[11px] leading-5" aria-live="polite">
        {activity.length === 0 && (
          <li className="text-muted-foreground">Awaiting events…</li>
        )}
        {activity.map((event) => (
          <motion.li
            key={event.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-2"
          >
            <span className="shrink-0 text-white/30 tabular-nums">{formatClock(event.timestamp)}</span>
            <span className="shrink-0 text-paper">{event.label}</span>
            <span className="truncate text-muted-foreground">{event.detail}</span>
          </motion.li>
        ))}
      </ul>
    </WidgetShell>
  );
}

export const LogsWidget = memo(LogsWidgetImpl);
