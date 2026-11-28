"use client";

import { memo, useEffect, useRef } from "react";
import { useMotionSafe } from "@/hooks/use-motion-safe";

/** Inline SVG turbulence used as a film-grain overlay. */
const NOISE_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.35'/%3E%3C/svg%3E\")";

/**
 * Charcoal backdrop the glass sits on: two slow silver pools of light (so the
 * glass has something to refract), a faint instrument grid, a pointer-following
 * light and film grain. Pure CSS; the pools hold still under reduced motion.
 */
function LayeredBackgroundImpl() {
  const lightRef = useRef<HTMLDivElement>(null);
  const motionSafe = useMotionSafe();

  useEffect(() => {
    if (!motionSafe) return;
    let raf = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        lightRef.current?.style.setProperty("--x", `${event.clientX}px`);
        lightRef.current?.style.setProperty("--y", `${event.clientY}px`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [motionSafe]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 bg-ink">
      {/* soft silver pools that drift slowly */}
      <div className="kreku-pool absolute -left-[10vw] -top-[20vh] h-[70vh] w-[70vh] rounded-full bg-[radial-gradient(circle,rgba(191,195,199,0.11),transparent_65%)]" />
      <div
        className="kreku-pool absolute -right-[12vw] bottom-[-25vh] h-[80vh] w-[80vh] rounded-full bg-[radial-gradient(circle,rgba(191,195,199,0.08),transparent_65%)]"
        style={{ animationDelay: "-14s", animationDuration: "38s" }}
      />
      <div className="absolute left-1/2 top-[35%] h-[55vh] w-[90vw] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(255,255,255,0.035),transparent_70%)]" />
      {/* instrument grid, fading out toward the edges */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.028) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse 80% 70% at 50% 45%, black 20%, transparent 100%)",
        }}
      />
      {/* pointer light */}
      <div
        ref={lightRef}
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(520px circle at var(--x, 50%) var(--y, 40%), rgba(255,255,255,0.035), transparent 70%)",
        }}
      />
      {/* film grain */}
      <div className="absolute inset-0 opacity-[0.06] mix-blend-overlay" style={{ backgroundImage: NOISE_URI }} />
      {/* vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.55))]" />
    </div>
  );
}

export const LayeredBackground = memo(LayeredBackgroundImpl);
