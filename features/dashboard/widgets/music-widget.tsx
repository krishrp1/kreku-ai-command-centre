"use client";

import { memo, useState } from "react";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { motion } from "framer-motion";
import { WidgetShell } from "@/features/dashboard/widget-shell";
import { useMotionSafe } from "@/hooks/use-motion-safe";
import { useSound } from "@/hooks/use-sound";

const BARS = Array.from({ length: 28 }, (_, i) => i);

const TRACKS = [
  { title: "Orbital Drift", artist: "Signal Array — Deep Systems" },
  { title: "Ion Trail", artist: "Vanta-3 — Low Orbit" },
  { title: "Helios Static", artist: "Relay Ghosts — Uplink" },
  { title: "Perigee", artist: "Signal Array — Deep Systems" },
  { title: "Cold Telemetry", artist: "Kessler — Debris Field" },
];

/** Mock music player with an animated waveform. No real audio playback. */
function MusicWidgetImpl() {
  const [playing, setPlaying] = useState(true);
  const [trackIndex, setTrackIndex] = useState(0);
  const motionSafe = useMotionSafe();
  const playSound = useSound();
  const animateBars = playing && motionSafe;
  const track = TRACKS[trackIndex];

  return (
    <WidgetShell title="Now Playing" source="simulated">
      <div className="flex h-full flex-col justify-center gap-3">
        <div className="leading-tight">
          <p className="text-sm text-foreground">{track.title}</p>
          <p className="font-mono text-[10px] text-muted-foreground">{track.artist}</p>
        </div>

        <div className="flex h-10 items-end gap-1" aria-hidden>
          {BARS.map((bar) => (
            <motion.span
              key={bar}
              className="w-1 flex-1 rounded-full bg-silver/55"
              animate={
                animateBars
                  ? { height: ["20%", `${30 + ((bar * 37) % 60)}%`, "20%"] }
                  : { height: "24%" }
              }
              transition={
                animateBars
                  ? { duration: 0.9 + (bar % 5) * 0.12, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 0.2 }
              }
            />
          ))}
        </div>

        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white/5 hover:text-paper"
            aria-label="Previous track"
            onClick={() => {
              playSound("click");
              setTrackIndex((i) => (i - 1 + TRACKS.length) % TRACKS.length);
            }}
          >
            <SkipBack className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => {
              playSound("click");
              setPlaying((p) => !p);
            }}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink transition-transform hover:scale-105"
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
          </button>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-white/5 hover:text-paper"
            aria-label="Next track"
            onClick={() => {
              playSound("click");
              setTrackIndex((i) => (i + 1) % TRACKS.length);
            }}
          >
            <SkipForward className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </WidgetShell>
  );
}

export const MusicWidget = memo(MusicWidgetImpl);
