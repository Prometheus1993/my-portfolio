"use client";

import { useRef, useState } from "react";
import { portfolioData } from "@/data/portfolio-data";

export default function ContactContent() {
  const email = portfolioData.contact.email;
  const emailRef = useRef<HTMLSpanElement>(null);
  const [status, setStatus] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Copied");
    } catch {
      const sel = window.getSelection();
      if (emailRef.current && sel) {
        const range = document.createRange();
        range.selectNodeContents(emailRef.current);
        sel.removeAllRanges();
        sel.addRange(range);
      }
      setStatus("Press Ctrl+C or Cmd+C");
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold tracking-tight">Contact</h2>
      <p className="wos-mono text-base">
        <span ref={emailRef}>{email}</span>
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={copy} className="wos-btn wos-btn-accent">
          Copy email
        </button>
        <a href={`mailto:${email}`} className="wos-btn">
          Open mail app
        </a>
        <span role="status" className="wos-mono text-[13px] text-[var(--wos-mute)]">
          {status}
        </span>
      </div>
      <p className="text-sm text-[var(--wos-mute)]">CV on request.</p>
    </div>
  );
}
