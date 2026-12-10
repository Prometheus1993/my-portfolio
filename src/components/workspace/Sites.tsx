import Image from "next/image";

export const SOLACE_STACK = ["React", "TypeScript", "Node", "SQLite", "Electron", "Vitest"];
const WOS_STACK = ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion"];

export function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Stack">
      {items.map((s) => (
        <li key={s} className="wos-stack-item">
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

export default function SitesContent({ onOpenSolace }: { onOpenSolace: () => void }) {
  return (
    <div className="wos-projects space-y-8">
      <h2 className="text-2xl font-semibold tracking-tight">Selected work</h2>

      <article className="wos-project-entry space-y-3">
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
        <button type="button" onClick={onOpenSolace} className="wos-btn w-fit">Open Solace</button>
      </article>

      <article className="wos-project-entry space-y-3 border-t pt-6">
        <h3 className="text-lg font-semibold tracking-tight">Workspace OS</h3>
        <p className="text-sm leading-relaxed text-[var(--wos-ink)]">
          This portfolio, built as a desktop workspace with draggable windows and a taskbar.
        </p>
        <p className="text-sm leading-relaxed text-[var(--wos-docker-copy)]">
          In the harbor, each container represents a public GitHub repository and each ship a recent commit. The server checks current repository visibility before sending activity to the browser, so private work stays private.
        </p>
        <Chips items={WOS_STACK} />
        <RepoLink href="https://github.com/Prometheus1993/my-portfolio" name="Workspace OS" />
      </article>
    </div>
  );
}
