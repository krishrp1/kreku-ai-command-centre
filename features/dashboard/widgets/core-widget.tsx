"use client";

import { memo } from "react";
import { AiCore } from "@/features/core/ai-core";
import { WidgetShell } from "@/features/dashboard/widget-shell";
import { useAssistantStore } from "@/store/assistant-store";

function CoreWidgetImpl() {
  const status = useAssistantStore((s) => s.status);
  return (
    <WidgetShell
      title="Kreku Core"
      action={
        <span className="meta-label flex items-center gap-1.5">
          <span
            aria-hidden
            className={status === "idle" ? "h-1.5 w-1.5 rounded-full bg-silver/60" : "h-1.5 w-1.5 rounded-full bg-kreku"}
          />
          {status}
        </span>
      }
    >
      <AiCore className="h-full w-full" />
    </WidgetShell>
  );
}

export const CoreWidget = memo(CoreWidgetImpl);
