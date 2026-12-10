"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import ArrowIcon from "./ArrowIcon";

const REPO = "https://github.com/Prometheus1993/solace-os";
const NOTES = `${REPO}/blob/main/CHANGELOG.md`;
const slot = "relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black/30";
const SolaceMedia = dynamic(() => import("./SolaceMedia"), { ssr: false, loading: () => <div className={slot} /> });

export default function SolaceContent({ preview = false, onExplore }: { preview?: boolean; onExplore?: () => void }) {
  if (preview) {
    return (
      <article className="wos-project-folio">
        <header className="wos-folio-heading"><h2>Solace</h2><p>A local-first<br />personal OS.</p></header>
        <div className="wos-folio-image">
          <Image src="/sites/solace-desk.png" alt="Solace’s personal desk with a hologram, books and terminal" width={1440} height={900} sizes="(min-width: 1024px) calc(clamp(26rem, 38vw, 35rem) - 48px), 90vw" />
        </div>
        <p className="wos-folio-caption">Training, school deadlines, books & manga.<span>React · Electron · SQLite</span></p>
        <footer className="wos-folio-footer">
          <button type="button" className="wos-folio-open" onClick={onExplore}>Open project<ArrowIcon size={19} /></button>
        </footer>
      </article>
    );
  }

  return (
    <article className="wos-solace-content space-y-5">
      <header className="wos-solace-summary space-y-2">
        <h2 className="wos-project-title">Solace</h2>
        <p className="text-base font-medium text-[var(--wos-docker-copy)]">A local-first personal OS</p>
        <p className="text-sm leading-relaxed text-[var(--wos-ink)]">Track school deadlines, training stats, books and manga. Sync with Garmin, connect Spotify, and watch the city change with Open-Meteo weather and the time of day.</p>
      </header>
      <SolaceMedia />
      <div className="flex flex-wrap items-center gap-3">
        <a href={REPO} target="_blank" rel="noreferrer" className="wos-btn wos-btn-accent">Source on GitHub<ArrowIcon diagonal size={14} /></a>
        <a href={NOTES} target="_blank" rel="noreferrer" className="wos-btn">Release notes v0.7.0</a>
      </div>
    </article>
  );
}
