"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { portfolioData } from "@/data/portfolio-data";
import type { HarborActivity } from "@/lib/github-harbor";
import CommitBoats from "./CommitBoats";
import HarborContainers from "./DockerContainers";
import { REGION_CSS, RING } from "./mapFrame";
import { HARBOR_SITE } from "./harborSite";
import { backendExperience } from "./backendExperience";
import { dockerExperience } from "./dockerExperience";
import { reactExperience } from "./reactExperience";

const SCALE = `min(100cqw / ${RING.w}, 100cqh / ${RING.h})`;
// AP Noorderplaats (51°13′52″N, 4°24′53″E), projected to (5139, 4544).
const CAMPUS_SITE = { x: 4799, y: 4379, width: 680, height: 330 };
const CAMPUS_ART_WIDTH = 280;
const unavailable: HarborActivity = { repositories: null, departures: null };
const campus = "https://www.ap.be/campus/campus-spoor-noord-noorderplaats";
const coursework = [
  { name: "Frontend & mobile", skills: reactExperience.coursework },
  { name: "Backend & APIs", skills: backendExperience.coursework },
  { name: "Databases", skills: ["PostgreSQL", "MySQL"] },
  { name: "Infrastructure", skills: dockerExperience.coursework },
];

interface LandmarkProps {
  place: string;
  title: string;
  site: { x: number; y: number; width: number; height: number };
  artwork: ReactNode;
  children: ReactNode;
  className?: string;
}

function Landmark({ place, title, site, artwork, children, className = "" }: LandmarkProps) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const positionPanel = useCallback(() => {
    const button = trigger.current;
    const card = panel.current;
    if (!button || !card || !card.matches(":popover-open")) return;
    const anchor = button.getBoundingClientRect();
    const { width, height } = card.getBoundingClientRect();
    const side = anchor.right + width + 32 <= window.innerWidth ? anchor.right + 16 : anchor.left - width - 16;
    card.style.setProperty("--landmark-card-left", `${Math.max(16, Math.min(side, window.innerWidth - width - 16))}px`);
    card.style.setProperty("--landmark-card-top", `${Math.max(16, Math.min(anchor.top, window.innerHeight - height - 76))}px`);
  }, []);

  useEffect(() => {
    if (!open || !panel.current) return;
    const observer = new ResizeObserver(positionPanel);
    observer.observe(panel.current);
    window.addEventListener("resize", positionPanel);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", positionPanel);
    };
  }, [open, positionPanel]);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={`wos-landmark-trigger ${className}`}
        style={{
          left: `calc(50cqw + ${SCALE} * ${site.x + site.width / 2 - RING.x - RING.w / 2})`,
          top: `calc(50cqh + ${SCALE} * ${site.y - RING.y - RING.h / 2})`,
          width: `calc(${SCALE} * ${site.width})`,
          aspectRatio: `${site.width} / ${site.height}`,
        }}
        aria-label={`${place} — ${title}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={id}
        popoverTarget={id}
      >
        {artwork}
        <span className="wos-landmark-caption" aria-hidden="true">{place}</span>
      </button>
      <div
        ref={panel}
        id={id}
        popover="auto"
        role="dialog"
        aria-labelledby={`${id}-title`}
        className="wos-landmark-card"
        onToggle={(event) => {
          const visible = event.newState === "open";
          setOpen(visible);
          if (visible) {
            positionPanel();
            close.current?.focus({ preventScroll: true });
          }
        }}
      >
        <header className="flex items-center justify-between gap-4">
          <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight">{title}</h2>
          <button
            ref={close}
            type="button"
            aria-label={`Close ${title}`}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-[var(--wos-mute)] hover:bg-white/10 hover:text-[var(--wos-ink)]"
            onClick={() => {
              panel.current?.hidePopover();
              trigger.current?.focus({ preventScroll: true });
            }}
          >
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>
          </button>
        </header>
        {children}
      </div>
    </>
  );
}

function HarborDetails({ activity }: { activity: HarborActivity | null }) {
  if (!activity) return <p role="status" className="mt-3 text-sm text-[var(--wos-mute)]">Loading public repositories and departures…</p>;
  const { repositories, departures } = activity;
  return (
    <>
      {!repositories ? (
        <p className="mt-3 text-sm text-[var(--wos-mute)]">Public repositories and departures are temporarily unavailable.</p>
      ) : (
        <>
          <p className="mt-3 text-sm leading-relaxed text-[var(--wos-docker-copy)]">Each container is a public repository. Each ship represents a recent public commit.</p>
          {repositories.length ? (
            <ul className="mt-3 divide-y divide-white/10">
              {repositories.map((repo) => (
                <li key={repo.id}>
                  <a href={repo.url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center justify-between gap-3 rounded-sm text-sm hover:text-[var(--wos-accent)]">
                    <span className="min-w-0 break-words">{repo.name}</span><span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : <p className="mt-3 text-sm text-[var(--wos-mute)]">No public repositories to show.</p>}
          <p className="mt-3 text-xs text-[var(--wos-mute)]">
            {!departures ? "Recent departures are temporarily unavailable." : departures.length ? `${departures.length} recent public ${departures.length === 1 ? "commit" : "commits"} in the sailing loop.` : "No recent public commits to replay."}
          </p>
        </>
      )}
    </>
  );
}

function CampusDetails() {
  return (
    <>
      <p className="mt-2 text-sm text-[var(--wos-docker-copy)]">Campus Spoor Noord · Noorderplaats</p>
      <ul className="mt-4 space-y-3 text-sm">
        {[...portfolioData.education].reverse().map(({ degree, period, status }) => (
          <li key={degree}>
            <p className="font-medium">{degree}</p>
            <p className="mt-0.5 text-xs text-[var(--wos-mute)]">{status} · {period}</p>
          </li>
        ))}
      </ul>
      <h3 className="mt-5 border-t border-white/10 pt-4 text-sm font-medium">Coursework</h3>
      <dl className="mt-2 space-y-2 text-xs leading-relaxed">
        {coursework.map(({ name, skills }) => (
          <div key={name}>
            <dt className="font-medium">{name}</dt>
            <dd className="text-[var(--wos-docker-copy)]">{skills.join(" · ")}</dd>
          </div>
        ))}
      </dl>
      <a href={campus} target="_blank" rel="noopener noreferrer" className="wos-text-link mt-2">Campus information <span aria-hidden="true">↗</span></a>
    </>
  );
}

export default function MapLandmarks() {
  const [activity, setActivity] = useState<HarborActivity | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/github/harbor", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Harbor activity unavailable");
        return response.json() as Promise<HarborActivity>;
      })
      .then(setActivity)
      .catch(() => { if (!controller.signal.aborted) setActivity(unavailable); });
    return () => controller.abort();
  }, []);

  return (
    <section aria-label="Antwerp landmarks" className="wos-landmarks">
      <div className="wos-landmark-region" style={{ ...REGION_CSS, containerType: "size" }}>
        <CommitBoats departures={activity?.departures ?? null} />
        <Landmark
          place="Haven van Antwerpen"
          title="GitHub repositories"
          site={HARBOR_SITE}
          className="wos-harbor-landmark"
          artwork={<HarborContainers repositories={activity?.repositories ?? []} />}
        >
          <HarborDetails activity={activity} />
        </Landmark>
        <Landmark
          place="AP Hogeschool"
          title="Education"
          site={CAMPUS_SITE}
          className="wos-campus-landmark"
          artwork={(
            <svg
              className="wos-campus-art"
              style={{ width: `max(20px, ${SCALE} * ${CAMPUS_ART_WIDTH})` }}
              viewBox="0 0 420 354"
              aria-hidden="true"
              focusable="false"
            >
              <image href="/map/ap-noorderplaats.webp" width="420" height="354" />
            </svg>
          )}
        >
          <CampusDetails />
        </Landmark>
      </div>
    </section>
  );
}
