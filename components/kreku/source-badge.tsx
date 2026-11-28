import { cn } from "@/lib/utils";

/** Where a panel's numbers come from, shown so simulated telemetry is never mistaken for real data. */
export type DataSource = "live" | "simulated";

const LABEL: Record<DataSource, string> = { live: "Live", simulated: "Sim" };
const TITLE: Record<DataSource, string> = {
  live: "Live data from a real source",
  simulated: "Simulated telemetry for demonstration",
};

export function SourceBadge({ source, className }: { source: DataSource; className?: string }) {
  return (
    <span
      title={TITLE[source]}
      className={cn(
        "shrink-0 rounded-full border px-1.5 font-mono text-[9px] leading-4 tracking-[0.12em] uppercase",
        source === "live" ? "border-kreku/30 text-kreku" : "border-white/10 text-white/40",
        className,
      )}
    >
      {source === "live" && (
        <span aria-hidden className="mr-1 inline-block h-1 w-1 -translate-y-px rounded-full bg-kreku" />
      )}
      {LABEL[source]}
      <span className="sr-only"> — {TITLE[source]}</span>
    </span>
  );
}
