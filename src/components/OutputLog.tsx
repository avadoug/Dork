"use client";

import { useEffect, useRef } from "react";
import type { LogEntry, Settings } from "@/game/types";

export function OutputLog({ entries, textSpeed }: { entries: LogEntry[]; textSpeed: Settings["textSpeed"] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [entries]);

  return (
    <div ref={ref} className={`output-log ${textSpeed === "relaxed" ? "relaxed" : ""}`} aria-live="polite">
      {entries.map((entry) => (
        <article key={entry.id} className={`log-entry ${entry.kind}`}>
          {entry.text}
        </article>
      ))}
    </div>
  );
}
