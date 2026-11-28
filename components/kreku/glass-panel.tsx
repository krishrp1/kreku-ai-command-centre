"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

interface GlassPanelProps extends HTMLMotionProps<"div"> {
  /** Adds the silver specular edge. */
  holo?: boolean;
  /** Adds subtle scanlines over the surface. */
  scan?: boolean;
}

/** Track the pointer so the sheen (see .glass-sheen) can follow it; CSS variables only, no re-render. */
function trackSheen(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  el.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

/** Base liquid-glass surface every panel and widget is built on. */
export const GlassPanel = forwardRef<HTMLDivElement, GlassPanelProps>(function GlassPanel(
  { className, holo = true, scan = false, children, onPointerMove, ...props },
  ref,
) {
  return (
    <motion.div
      ref={ref}
      className={cn("glass glass-sheen relative rounded-2xl", holo && "holo-border", scan && "scanlines", className)}
      onPointerMove={(event) => {
        trackSheen(event);
        onPointerMove?.(event);
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
});
