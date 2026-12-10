"use client";

import Image from "next/image";
import ArrowIcon from "./ArrowIcon";
import GithubActivity from "./GithubActivity";

interface DesktopProps {
  mobileMap: boolean;
  onToggleMap: () => void;
  onOpenProjects: () => void;
  onOpenExperience: () => void;
  onOpenSolace: () => void;
}

export default function Desktop({ mobileMap, onToggleMap, onOpenProjects, onOpenExperience, onOpenSolace }: DesktopProps) {
  return (
    <div className={`wos-profile ${mobileMap ? "wos-profile-map" : ""}`}>
      <h1 className="wos-profile-name"><span>Jesus</span><span>O.Bulan<span className="wos-name-period">.</span></span></h1>
      <div className="wos-profile-details">
        <p className="wos-profile-intro">I build interfaces.<br />And what’s behind them.</p>
        <p className="wos-profile-bio">Software development student.<br />Based in Antwerp, Belgium.</p>
        <nav aria-label="Explore my work" className="wos-profile-actions">
          <button type="button" onClick={onOpenProjects}><span>Selected work</span><ArrowIcon /></button>
          <button type="button" onClick={onOpenExperience}><span>Experience</span><ArrowIcon /></button>
        </nav>
      </div>
      <button type="button" onClick={onToggleMap} aria-pressed={mobileMap} className="wos-map-action">
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></svg>
        {mobileMap ? "Back to profile" : "Explore my city"}<ArrowIcon diagonal size={14} />
      </button>
      <div className="wos-profile-details">
        <p className="wos-profile-status"><span aria-hidden="true" />Incoming intern at Devoteam<br /><span className="wos-status-date">February — May 2027</span></p>
        <button type="button" onClick={onOpenSolace} className="wos-mobile-project">
          <span className="wos-mobile-project-image"><Image src="/sites/solace-desk.png" alt="Solace desk interface" width={1440} height={900} sizes="(max-width: 1023px) 90vw, 1px" /></span>
          <span className="wos-mobile-project-caption"><strong>Solace</strong><span>A local-first personal OS</span><ArrowIcon diagonal /></span>
        </button>
      </div>
      <details className="wos-profile-activity wos-profile-details">
        <summary>On GitHub<ArrowIcon diagonal size={14} /></summary>
        <GithubActivity />
      </details>
    </div>
  );
}
