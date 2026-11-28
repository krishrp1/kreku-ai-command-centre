"use client";

import { memo, useState } from "react";
import { Check } from "lucide-react";
import { WidgetShell } from "@/features/dashboard/widget-shell";
import { useSound } from "@/hooks/use-sound";
import { cn } from "@/lib/utils";

const INITIAL_TASKS = [
  { id: "t1", label: "Review satellite telemetry", done: false },
  { id: "t2", label: "Recalibrate neural lattice", done: false },
  { id: "t3", label: "Rotate encryption keys", done: true },
  { id: "t4", label: "Archive mission logs", done: false },
];

function TasksWidgetImpl() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const playSound = useSound();

  const toggle = (id: string) => {
    playSound("click");
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
    );
  };

  return (
    <WidgetShell
      title="Tasks"
      action={
        <span className="meta-label tabular-nums">
          {tasks.filter((t) => t.done).length}/{tasks.length}
        </span>
      }
    >
      <ul className="flex h-full flex-col gap-0.5 overflow-y-auto">
        {tasks.map((task) => (
          <li key={task.id}>
            <button
              type="button"
              onClick={() => toggle(task.id)}
              className="group flex min-h-8 w-full items-center gap-2.5 rounded-lg px-1.5 text-left transition-colors hover:bg-white/[0.04]"
            >
              <span
                className={cn(
                  "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                  task.done
                    ? "border-paper/70 bg-paper text-ink"
                    : "border-white/20 text-transparent group-hover:border-white/45",
                )}
                aria-hidden
              >
                <Check className="h-3 w-3" />
              </span>
              <span
                className={cn(
                  "truncate text-[13px]",
                  task.done ? "text-muted-foreground line-through" : "text-foreground",
                )}
              >
                {task.label}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </WidgetShell>
  );
}

export const TasksWidget = memo(TasksWidgetImpl);
