"use client";

import { useEffect, useId, useRef } from "react";
import { useMotionPaused } from "./MotionContext";
import { STATION_SITE } from "./stationSite";

// Four short illustrative approach tracks; the center of the hall sits at the iRail station anchor.
const TRACKS = [
  "M190 260V730C190 880 220 960 310 1030C360 1100 440 1160 440 1230",
  "M250 260V730C250 880 280 960 310 1030C360 1100 440 1160 440 1230",
  "M310 260V730C310 860 360 900 390 990C430 1080 500 1130 500 1230",
  "M370 260V730C370 860 400 900 390 990C430 1080 500 1130 500 1230",
];

function Train() {
  return (
    <>
      {[-45, -14, 17].map((x) => (
        <g key={x}>
          <rect x={x} y="-8" width="28" height="16" rx="3" fill="#678b9c" stroke="#a1c5d2" strokeWidth="1.5" />
          <path d={`M${x + 5} -4h17M${x + 5} 4h17`} stroke="#c2e6ef" strokeWidth="2" opacity=".7" />
        </g>
      ))}
      <circle cx="-47" cy="0" r="4" fill="#d4f6ff" />
      <circle cx="47" cy="0" r="3" fill="#dda58c" />
    </>
  );
}

export default function GitStation() {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const { paused } = useMotionPaused();

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (paused || document.hidden || calm.matches) svg.current?.pauseAnimations();
      else svg.current?.unpauseAnimations();
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    calm.addEventListener("change", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      calm.removeEventListener("change", sync);
    };
  }, [paused]);

  return (
    <svg ref={svg} viewBox={`0 0 ${STATION_SITE.width} ${STATION_SITE.height}`} fill="none" aria-hidden="true" focusable="false" className="wos-git-station">
      <defs>
        {TRACKS.map((d, index) => <path key={d} id={`${id}-track-${index}`} d={d} />)}
      </defs>
      <g className="wos-station-yard">
        <path d="M110 40H450V690L555 1240H285L120 720Z" fill="transparent" />
        <g className="wos-station-tracks" stroke="#40535c" strokeWidth="3">
          {TRACKS.map((d) => <path key={d} d={d} />)}
        </g>
        <g stroke="#f05032" strokeWidth="3">
          {TRACKS.map((d) => <path key={d} d={d} pathLength="1" strokeDasharray="1" className="wos-station-route-light" />)}
        </g>
        <g className="wos-station-junction" fill="#182a33" stroke="#7898a4" strokeWidth="3">
          <circle cx="310" cy="1030" r="8" />
          <circle cx="390" cy="990" r="8" />
        </g>
        <g stroke="#51646b" strokeWidth="2" opacity=".45">
          {Array.from({ length: 18 }, (_, index) => {
            const y = 280 + index * 26;
            return <path key={y} d={`M175 ${y}H385`} />;
          })}
        </g>
        <path d="M150 220H410V670H150Z" fill="#14232c" fillOpacity=".65" stroke="#405b68" strokeWidth="3" />
        {[160, 220, 280, 340, 400].map((x) => (
          <g key={x}>
            <path d={`M${x - 8} 240h16v420h-16Z`} fill="#233b47" stroke="#4d6e7a" strokeWidth="2" />
            <path className="wos-station-platform-light" d={`M${x} 250v400`} stroke="#7898a4" strokeWidth="2" />
          </g>
        ))}
        <g className="wos-station-trains">
          {[0, 3].map((track, index) => (
            <g key={track}>
              <animateMotion dur={`${44 + index * 10}s`} begin={`${-12 - index * 23}s`} repeatCount="indefinite" rotate="auto" keyTimes="0;.36;.64;1" keyPoints="1;.18;.18;1" calcMode="linear">
                <mpath href={`#${id}-track-${track}`} />
              </animateMotion>
              <Train />
            </g>
          ))}
        </g>
        <g className="wos-station-static-train" transform="translate(250 460) rotate(90)"><Train /></g>
        <g stroke="#567381" strokeWidth="2" opacity=".65">
          {[260, 320, 380, 440, 500, 560, 620].map((y) => <path key={y} d={`M150 ${y}h260`} />)}
          <path d="M150 220 175 240v410l-25 20m260-450-25 20v410l25 20" />
        </g>
        <g stroke="#66828b" strokeWidth="3" strokeLinejoin="round">
          <path d="M115 75h120v120H115Zm210 0h120v120H325Z" fill="#203540" />
          <path d="M105 65h140v24H105Zm210 0h140v24H315Z" fill="#304b57" />
          <path d="M130 105h90v66h-90Zm210 0h90v66h-90Z" fill="#1b2c35" />
          <path d="M230 65h100v150H230Z" fill="#28424d" />
          <circle cx="280" cy="130" r="54" fill="#304d58" />
          <circle cx="280" cy="130" r="40" fill="#223b47" />
          <path d="M280 76v108m-54-54h108m-92-38 76 76m0-76-76 76" opacity=".65" />
          <circle cx="280" cy="130" r="12" fill="#698792" />
        </g>
        <path className="wos-station-facade-light" d="M125 185h100m110 0h100m-185 25h60" stroke="#a3b6af" strokeWidth="4" />
      </g>
    </svg>
  );
}
