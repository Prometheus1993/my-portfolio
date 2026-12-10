export interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

function attribute(tag: string, name: string) {
  return tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`))?.[1];
}

/** Read only calendar data from GitHub's public HTML; never forward its markup. */
export function parseContributions(html: string): ContributionDay[] {
  const counts = new Map<string, number>();
  for (const match of html.matchAll(/<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/g)) {
    const id = attribute(match[1], "for");
    const text = match[2].replace(/<[^>]*>/g, "").trim();
    const count = text.match(/^([\d,]+) contributions?\b/);
    if (id && (count || text.startsWith("No contributions"))) {
      counts.set(id, count ? Number(count[1].replaceAll(",", "")) : 0);
    }
  }

  const days = new Map<string, ContributionDay>();
  for (const [tag] of html.matchAll(/<td\b[^>]*>/g)) {
    const date = attribute(tag, "data-date");
    if (!date) continue;
    const level = attribute(tag, "data-level");
    const count = counts.get(attribute(tag, "id") ?? "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date || !/^[0-4]$/.test(level ?? "") || count === undefined) {
      throw new Error("Invalid GitHub contribution calendar");
    }
    days.set(date, { date, count, level: Number(level) });
  }
  if (!days.size) throw new Error("GitHub contribution calendar missing");
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}
