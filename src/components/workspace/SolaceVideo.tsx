"use client";

import { useEffect, useRef, useState } from "react";

const glyph = { width: 14, height: 14, viewBox: "0 0 14 14", fill: "currentColor", "aria-hidden": true };

export interface SolaceVideoSource {
  src: string;
  webm?: string;
  poster: string;
  label?: string;
}

export default function SolaceVideo({ video, paused }: { video: SolaceVideoSource; paused: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (paused || document.hidden) v.pause();
    const onVis = () => {
      if (document.hidden) v.pause();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [paused]);

  return (
    <>
      <video
        ref={ref}
        aria-label={video.label ?? "Solace demo"}
        controls
        muted
        playsInline
        preload="none"
        poster={video.poster}
        onPlay={() => setStarted(true)}
        onError={() => setFailed(true)}
        className="absolute inset-0 h-full w-full object-contain"
      >
        {video.webm && <source src={video.webm} type="video/webm" />}
        <source src={video.src} type="video/mp4" />
      </video>
      {!started && !failed && <button
        type="button"
        aria-label="Play Solace demo"
        onClick={() => {
          const v = ref.current;
          if (!v) return;
          v.play().catch(() => {});
        }}
        className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-black/75 px-5 py-3 text-sm text-[#f4efe5] transition-colors hover:bg-black/90"
      >
        <svg {...glyph}><path d="M3.5 1.800v10.400L12 7z" /></svg>
        Watch demo
      </button>}
      {failed && <p className="absolute inset-0 grid place-items-center bg-black/80 p-6 text-center text-sm text-[#f4efe5]">
        <a href={video.src} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Open the Solace demo video ↗</a>
      </p>}
    </>
  );
}
