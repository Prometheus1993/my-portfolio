import Image from "next/image";

export const SOLACE_STACK = ["React", "TypeScript", "Node", "SQLite", "Electron", "Vitest"];
const WOS_STACK = ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion"];

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Stack">
      {items.map((s) => (
        <li key={s} className="wos-mono rounded-full border border-white/10 px-2.5 py-1 text-[13px] text-[var(--wos-mute)]">
          {s}
        </li>
      ))}
    </ul>
  );
}

function RepoLink({ href, name }: { href: string; name: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="wos-btn w-fit" aria-label={`${name} repository on GitHub`}>
      Repository
    </a>
  );
}

export default function SitesContent() {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold tracking-tight">Sites</h2>

      <article className="space-y-3">
        <Image
          src="/sites/solace-desk.png"
          alt="Solace, the desk view"
          width={1440}
          height={900}
          sizes="(min-width: 1024px) 40vw, 90vw"
          className="w-full rounded-xl border border-white/10"
        />
        <h3 className="text-lg font-semibold tracking-tight">Solace</h3>
        <p className="text-sm leading-relaxed text-[var(--wos-ink)]">
          A local-first personal OS that tracks training, study and reading in one SQLite file.
        </p>
        <Chips items={SOLACE_STACK} />
        <RepoLink href="https://github.com/Prometheus1993/solace-os" name="Solace" />
      </article>

      <article className="space-y-3 border-t border-white/[0.07] pt-6">
        <h3 className="text-lg font-semibold tracking-tight">Workspace OS</h3>
        <p className="text-sm leading-relaxed text-[var(--wos-ink)]">
          This portfolio, built as a desktop workspace with draggable windows and a taskbar.
        </p>
        <Chips items={WOS_STACK} />
        <RepoLink href="https://github.com/Prometheus1993/my-portfolio" name="Workspace OS" />
      </article>
    </div>
  );
}
