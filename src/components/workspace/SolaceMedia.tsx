"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useMotionPaused } from "./MotionContext";
import SolaceVideo, { type SolaceVideoSource } from "./SolaceVideo";

const MANIFEST = "/sites/solace/media.json";

interface Media {
  video?: SolaceVideoSource;
  fullVideo?: { src: string; label: string };
  credits?: string;
  images: { src: string; alt: string }[];
}

type Item = ({ kind: "video" } & SolaceVideoSource) | { kind: "image"; src: string; alt: string };

/** Media slot plus thumbnail strip for the Solace window. Loaded client-side only, so the video code stays out of the first bundle. */
export default function SolaceMedia() {
  const { paused } = useMotionPaused();
  const [media, setMedia] = useState<Media | null>(null);
  const [sel, setSel] = useState(0);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    fetch(MANIFEST)
      .then((r) => r.json() as Promise<Media>)
      .then(setMedia)
      .catch(() => setMedia({ images: [] }));
  }, []);

  const items: Item[] = media
    ? [...(media.video ? [{ kind: "video" as const, ...media.video }] : []), ...media.images.map((i) => ({ kind: "image" as const, ...i }))]
    : [];
  const cur = items[Math.min(sel, items.length - 1)];

  const onKeys = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const n = (sel + step + items.length) % items.length;
    setSel(n);
    thumbs.current[n]?.focus();
  };

  return (
    <div className="wos-solace-media space-y-2">
      <div className="wos-media-frame relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black/30">
        {cur?.kind === "video" && <SolaceVideo key={cur.src} video={cur} paused={paused} />}
        {cur?.kind === "image" && <Image src={cur.src} alt={cur.alt} fill sizes="36rem" className="object-cover" />}
        {media && !cur && <p className="absolute inset-0 grid place-items-center text-sm text-[var(--wos-mute)]">Media unavailable.</p>}
      </div>
      {items.length > 1 && (
        <div role="group" aria-label="Solace media" onKeyDown={onKeys} className="flex gap-2">
          {items.map((it, i) => (
            <button
              key={it.kind === "video" ? "video" : it.src}
              ref={(el) => {
                thumbs.current[i] = el;
              }}
              type="button"
              tabIndex={i === sel ? 0 : -1}
              aria-pressed={i === sel}
              aria-label={it.kind === "video" ? "Show video" : `Show image: ${it.alt}`}
              onClick={() => setSel(i)}
              className={`relative aspect-[1024/708] w-20 overflow-hidden rounded-lg border transition-colors ${
                i === sel ? "border-[var(--wos-ink)]" : "border-white/10 opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={it.kind === "video" ? it.poster : it.src} alt="" fill sizes="5rem" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      {(media?.fullVideo || media?.credits) && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--wos-mute)]">
          {media.fullVideo && <a href={media.fullVideo.src} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{media.fullVideo.label} ↗</a>}
          {media.credits && <a href={media.credits} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Video credits ↗</a>}
        </div>
      )}
    </div>
  );
}
