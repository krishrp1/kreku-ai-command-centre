"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { APP_NAME, APP_TAGLINE, BOOT_TOTAL_MS } from "@/lib/constants";
import { useMotionSafe } from "@/hooks/use-motion-safe";
import { useSound } from "@/hooks/use-sound";
import { useSystemStore } from "@/store/system-store";

interface BootStep {
  at: number; // progress fraction when this line appears
  text: string;
  /** A reading from this browser; shown in full white so it stands apart from the scripted lines. */
  value?: string;
}

const SCRIPTED: BootStep[] = [
  { at: 0.03, text: "Initialising power core" },
  { at: 0.16, text: "Scanning hardware matrix" },
  { at: 0.42, text: "Mounting encrypted volumes" },
  { at: 0.58, text: "Loading AI modules" },
  { at: 0.74, text: "Calibrating neural lattice" },
  { at: 0.9, text: "Synchronising voice interface" },
  { at: 0.98, text: "Artificial intelligence online" },
];

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: { effectiveType?: string };
};

/** Real, harmless facts about the visitor's device, read once on mount. */
function readDiagnostics(): BootStep[] {
  const nav = navigator as NavigatorWithHints;
  const steps: BootStep[] = [];
  if (nav.hardwareConcurrency) steps.push({ at: 0.24, text: "CPU threads", value: String(nav.hardwareConcurrency) });
  if (nav.deviceMemory) steps.push({ at: 0.32, text: "Memory", value: `${nav.deviceMemory} GB` });
  steps.push({ at: 0.5, text: "Display", value: `${screen.width}×${screen.height} @${window.devicePixelRatio}x` });
  if (nav.connection?.effectiveType) steps.push({ at: 0.66, text: "Network", value: nav.connection.effectiveType.toUpperCase() });
  steps.push({ at: 0.82, text: "Timezone", value: Intl.DateTimeFormat().resolvedOptions().timeZone });
  return steps;
}

/** Fine line art behind the pill: orbits, axes and nodes. Decorative. */
function Schematic() {
  const nodes = [-470, -300, 300, 470];
  return (
    <svg
      viewBox="-800 -450 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
    >
      <g fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1">
        <circle r="400" />
        <circle r="250" strokeDasharray="2 6" />
        <circle r="120" />
        <circle cx="-370" r="330" />
        <circle cx="370" r="330" />
        <circle cx="-470" r="78" />
        <circle cx="470" r="78" />
        <ellipse rx="660" ry="170" strokeDasharray="2 6" />
      </g>
      <g stroke="rgba(255,255,255,0.1)" strokeDasharray="1 5">
        <line x1="-760" x2="760" y1="0" y2="0" />
        <line x1="0" x2="0" y1="-430" y2="430" />
      </g>
      {nodes.map((x) => (
        <circle key={x} cx={x} cy="0" r="3.5" fill="rgba(242,242,242,0.7)" />
      ))}
    </svg>
  );
}

/** Boot screen: diagnostics, a liquid progress pill, then a soft hand-off to the dashboard. Skippable. */
export function BootSequence() {
  const completeBoot = useSystemStore((s) => s.completeBoot);
  const playSound = useSound();
  const motionSafe = useMotionSafe();
  const [progress, setProgress] = useState(0);
  const [diagnostics, setDiagnostics] = useState<BootStep[]>([]);
  const startRef = useRef<number | null>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    // navigator/screen exist only after mount
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDiagnostics(readDiagnostics());
  }, []);

  useEffect(() => {
    playSound("boot");
    let raf = 0;
    const tick = (time: number) => {
      startRef.current ??= time;
      const fraction = Math.min(1, (time - startRef.current) / BOOT_TOTAL_MS);
      // ease out so the readout lingers near the end like real firmware
      setProgress(Math.round((1 - Math.pow(1 - fraction, 2)) * 100));
      if (fraction >= 1) {
        if (!doneRef.current) {
          doneRef.current = true;
          setTimeout(completeBoot, 450);
        }
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [completeBoot, playSound]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter") completeBoot();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [completeBoot]);

  const steps = useMemo(
    () => [...SCRIPTED, ...diagnostics].sort((a, b) => a.at - b.at),
    [diagnostics],
  );
  const visible = steps.filter((step) => progress / 100 >= step.at);
  const online = progress >= 100;

  return (
    <motion.div
      className="relative z-20 h-full overflow-hidden bg-ink"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, filter: "blur(10px)" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* a slow, dark liquid body drifting behind everything */}
      <div aria-hidden className="kreku-pool kreku-liquid absolute left-1/2 top-1/2 h-[46vmin] w-[46vmin] -translate-x-1/2 -translate-y-1/2" />
      <Schematic />

      {/* top corners */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5 md:p-8">
        <span className="font-display text-xs font-semibold tracking-[0.32em] text-paper">{APP_NAME}</span>
        <span className="meta-label tabular-nums">{APP_TAGLINE}</span>
      </div>

      {/* centre: liquid progress pill */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-5">
        <div
          role="progressbar"
          aria-label="Boot progress"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="glass-strong holo-border relative h-14 w-64 overflow-hidden rounded-full sm:w-72"
        >
          {/* the fill: a column of liquid whose top edge is a moving wave */}
          <div
            className="absolute inset-y-0 left-0 overflow-hidden transition-[width] duration-200 ease-out"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(191,195,199,0.16),rgba(242,242,242,0.32))]" />
            <svg
              className={motionSafe ? "kreku-wave absolute -right-3 top-0 h-full w-6" : "absolute -right-3 top-0 h-full w-6"}
              viewBox="0 0 24 56"
              preserveAspectRatio="none"
              aria-hidden
            >
              <path d="M12 0 C 20 7, 4 14, 12 21 S 20 35, 12 42 S 4 52, 12 56 L 0 56 L 0 0 Z" fill="rgba(242,242,242,0.32)" />
            </svg>
          </div>
          <span className="relative flex h-full items-center justify-center gap-3 font-mono text-[11px] tracking-[0.28em] text-paper uppercase">
            {online ? "System online" : "Initialising"}
            <span className="tabular-nums text-white/55">{String(progress).padStart(3, "0")}</span>
          </span>
        </div>
        <p className="meta-label">Personal operating system</p>
      </div>

      {/* bottom-left: diagnostics */}
      <div
        className="absolute bottom-5 left-5 w-[min(22rem,calc(100%-2.5rem))] font-mono text-[10px] leading-5 tracking-[0.1em] uppercase md:bottom-8 md:left-8"
        aria-live="polite"
      >
        <AnimatePresence initial={false}>
          {visible.slice(-7).map((step) => (
            <motion.div
              key={step.text}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
              className="flex gap-2 text-white/40"
            >
              <span aria-hidden>&gt;&gt;</span>
              <span>{step.text}</span>
              <span className="ml-auto pl-3 text-right">
                {step.value ? <span className="text-paper normal-case">{step.value}</span> : "ok"}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={completeBoot}
        className="absolute bottom-5 right-5 flex h-9 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase transition-colors hover:border-white/25 hover:text-paper md:bottom-8 md:right-8"
      >
        Skip boot
        <kbd className="rounded border border-white/10 px-1 text-[9px] text-white/40">Esc</kbd>
      </button>
    </motion.div>
  );
}
