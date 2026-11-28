"use client";

import type { CSSProperties } from "react";
import { RotateCcw } from "lucide-react";
import ReactGridLayout, { useContainerWidth, type Layout } from "react-grid-layout";
import { WIDGETS } from "@/features/dashboard/widget-registry";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useDashboardStore, type WidgetId } from "@/store/dashboard-store";
import { useSound } from "@/hooks/use-sound";

/** Drag-and-drop widget dashboard; layout persists to localStorage. */
export function DashboardView() {
  const { width, containerRef, mounted } = useContainerWidth();
  const layout = useDashboardStore((s) => s.layout);
  const setLayout = useDashboardStore((s) => s.setLayout);
  const resetLayout = useDashboardStore((s) => s.resetLayout);
  const layoutVersion = useDashboardStore((s) => s.layoutVersion);
  const playSound = useSound();
  // Below md the grid collapses into stacked cards.
  const isMobile = useMediaQuery("(max-width: 767px)");

  const resetButton = (
    <button
      type="button"
      onClick={() => {
        playSound("click");
        resetLayout();
      }}
      className="flex h-8 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:border-white/25 hover:text-paper"
      aria-label="Reset dashboard layout"
    >
      <RotateCcw className="h-3 w-3" aria-hidden />
      Reset layout
    </button>
  );

  const header = (
    <header className="mb-4 flex items-end justify-between gap-4">
      <div>
        <p className="meta-label">Overview</p>
        <h1 className="mt-1 font-display text-2xl font-light tracking-tight text-paper md:text-3xl">Command Centre</h1>
      </div>
      {!isMobile && resetButton}
    </header>
  );

  if (isMobile) {
    // Phones: no drag. Small dials pair up two to a row; everything else spans the width.
    return (
      <div>
        {header}
        <div className="grid grid-cols-2 gap-3">
          {layout.map((item, index) => {
            const Widget = WIDGETS[item.i as WidgetId];
            const small = item.w <= 2;
            return (
              <div
                key={item.i}
                className={small ? "kreku-rise col-span-1 h-44" : "kreku-rise col-span-2"}
                style={{
                  "--i": index,
                  ...(small ? {} : { height: Math.min(360, Math.max(168, item.h * 34)) }),
                } as CSSProperties}
              >
                <Widget />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef}>
      {header}
      {mounted && (
        <ReactGridLayout
          key={layoutVersion}
          layout={layout}
          width={width}
          gridConfig={{ cols: 12, rowHeight: 34, margin: [16, 16], containerPadding: [0, 0] }}
          dragConfig={{ enabled: true, handle: ".widget-drag-handle" }}
          resizeConfig={{ enabled: true, handles: ["se"] }}
          onLayoutChange={(next: Layout) => setLayout(next)}
        >
          {layout.map((item) => {
            const Widget = WIDGETS[item.i as WidgetId];
            // stagger by position, top-left first
            const order = item.y * 12 + item.x;
            return (
              <div key={item.i}>
                <div className="kreku-rise h-full" style={{ "--i": Math.round(order / 6) } as CSSProperties}>
                  <Widget />
                </div>
              </div>
            );
          })}
        </ReactGridLayout>
      )}
    </div>
  );
}
