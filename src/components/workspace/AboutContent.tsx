export default function AboutContent() {
  return (
    <div className="space-y-3">
      <h2 className="text-2xl font-semibold tracking-tight">About</h2>
      <p className="text-sm leading-relaxed text-[var(--wos-ink)]">
        The wallpaper is a line map of Antwerp within the Ring, with the Scheldt as a flat area and the Onze-Lieve-Vrouwekathedraal marked.
      </p>
      <p className="text-[13px] text-[var(--wos-mute)]">
        Map data ©{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-[var(--wos-ink)]"
        >
          OpenStreetMap contributors
        </a>
        .
      </p>
    </div>
  );
}
