"use client";

import { GripVertical } from "lucide-react";
import { GlassPanel } from "@/components/kreku/glass-panel";
import { SourceBadge, type DataSource } from "@/components/kreku/source-badge";
import { cn } from "@/lib/utils";

interface WidgetShellProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  /** Extra element rendered on the right side of the header. */
  action?: React.ReactNode;
  /** Data provenance badge; omit for widgets that only hold the user's own input. */
  source?: DataSource;
}

/** Chrome shared by every dashboard widget: header, drag handle, glass body. */
export function WidgetShell({ title, children, className, action, source }: WidgetShellProps) {
  return (
    <GlassPanel className={cn("group/widget relative flex h-full flex-col overflow-hidden p-4", className)}>
      <div className="mb-3 flex min-h-5 items-center gap-2">
        <GripVertical
          className="widget-drag-handle -ml-1 h-3.5 w-3.5 shrink-0 cursor-grab text-white/20 transition-colors group-hover/widget:text-white/45 hover:text-paper"
          aria-label={`Drag ${title} widget`}
        />
        <h2 className="meta-label truncate text-silver">{title}</h2>
        {source && <SourceBadge source={source} />}
        {action && <div className="ml-auto shrink-0">{action}</div>}
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </GlassPanel>
  );
}
