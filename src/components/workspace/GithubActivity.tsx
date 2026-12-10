"use client";

import { useEffect, useState } from "react";

interface Commit {
  repository: string;
  message: string;
  date: string;
  url: string;
}

function relativeDate(date: string) {
  const days = Math.max(0, Math.floor((Date.now() - Date.parse(date)) / 86400000));
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(date));
}

export default function GithubActivity() {
  const [latest, setLatest] = useState<Commit | null | undefined>(undefined);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/github/commits", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Activity unavailable");
        return response.json() as Promise<{ commits: Commit[] }>;
      })
      .then(({ commits }) => setLatest(commits[0] ?? null))
      .catch(() => {
        if (!controller.signal.aborted) setLatest(null);
      });
    return () => controller.abort();
  }, []);

  return (
    <section aria-labelledby="github-activity-title" className="wos-mono mt-7 border-t border-white/10 pt-5 text-[13px] leading-5">
      <h2 id="github-activity-title" className="text-[var(--wos-steel)]">
        <span aria-hidden="true">$ git log -1</span>
        <span className="sr-only">GitHub activity</span>
      </h2>
      {latest === undefined && <p role="status" className="mt-3 text-[var(--wos-mute)]">Loading latest commit…</p>}
      {latest === null && <p className="mt-3 text-[var(--wos-mute)]">Recent commits unavailable.</p>}
      {latest && (
        <a href={latest.url} target="_blank" rel="noopener noreferrer" className="group mt-3 block rounded-sm">
          <div className="flex flex-wrap items-baseline gap-x-2 text-[11px] text-[var(--wos-mute)]">
            <span className="break-all">{latest.repository}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={latest.date} title={new Date(latest.date).toLocaleString("en-GB")}>{relativeDate(latest.date)}</time>
          </div>
          <p className="mt-0.5 flex items-start gap-2 text-[var(--wos-ink)] transition-colors group-hover:text-[var(--wos-steel)]">
            <span className="min-w-0 flex-1 line-clamp-2 break-words">{latest.message}</span>
            <span aria-hidden="true" className="shrink-0">↗</span>
          </p>
        </a>
      )}
      <a href="https://github.com/Prometheus1993?tab=overview" target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-sm text-[var(--wos-mute)] underline underline-offset-4 transition-colors hover:text-[var(--wos-ink)]">
        View activity on GitHub <span aria-hidden="true">↗</span>
      </a>
    </section>
  );
}
