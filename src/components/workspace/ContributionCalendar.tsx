"use client";

import { useEffect, useState } from "react";
import type { ContributionDay } from "@/lib/github-contributions";

const COLORS = ["bg-white/[0.07]", "bg-[#2c4355]", "bg-[#405f78]", "bg-[#6f8fae]", "bg-[#b0c9df]"];

export default function ContributionCalendar() {
  const [days, setDays] = useState<ContributionDay[] | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/github/contributions", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Calendar unavailable");
        return response.json() as Promise<{ days: ContributionDay[] }>;
      })
      .then((data) => setDays(data.days))
      .catch(() => {
        if (!controller.signal.aborted) setDays([]);
      });
    return () => controller.abort();
  }, []);

  if (days === null) return <p role="status" className="mt-4 text-[var(--wos-mute)]">Loading contributions…</p>;
  if (!days.length) return <p className="mt-4 text-[var(--wos-mute)]">Contribution calendar unavailable.</p>;

  const total = days.reduce((sum, day) => sum + day.count, 0);
  const padding = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const cells: (ContributionDay | null)[] = [...Array<null>(padding).fill(null), ...days];
  const weeks = Math.ceil(cells.length / 7);

  return (
    <div className="mt-4">
      <div className="mb-2 flex flex-wrap justify-between gap-x-2 text-[11px] text-[var(--wos-mute)]">
        <span>{total.toLocaleString("en")} contributions</span>
        <span>past year</span>
      </div>
      <div aria-hidden="true" className="grid grid-flow-col grid-rows-7 gap-[2px]" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>
        {cells.map((day, i) => (
          <span
            key={day?.date ?? `padding-${i}`}
            title={day ? `${day.count} ${day.count === 1 ? "contribution" : "contributions"} on ${day.date}` : undefined}
            className={`aspect-square rounded-[1px] ${day ? COLORS[day.level] : ""}`}
          />
        ))}
      </div>
      <div aria-hidden="true" className="mt-2 flex items-center justify-end gap-1 text-[10px] text-[var(--wos-mute)]">
        <span className="mr-1">Less</span>
        {COLORS.map((color) => <span key={color} className={`h-2 w-2 rounded-[1px] ${color}`} />)}
        <span className="ml-1">More</span>
      </div>
    </div>
  );
}
