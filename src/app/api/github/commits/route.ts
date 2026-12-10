import { z } from "zod";

const headers = { Accept: "application/vnd.github+json", "User-Agent": "jesus-obulan-portfolio" };
const visibilitySchema = z.object({ full_name: z.string(), private: z.boolean() });
const resultSchema = z.object({
  items: z.array(z.object({
    sha: z.string().regex(/^[a-f0-9]{40}$/),
    repository: z.object({ full_name: z.string().regex(/^[\w.-]+\/[\w.-]+$/) }),
    commit: z.object({
      message: z.string(),
      author: z.object({ date: z.string().refine((date) => Number.isFinite(Date.parse(date))) }),
    }),
  })),
});

export async function GET() {
  const empty = { commits: [] };
  const noCache = { "Cache-Control": "no-store" };
  try {
    // Anonymous requests intentionally keep this feed limited to public work.
    const signal = AbortSignal.timeout(8000);
    const query = new URLSearchParams({
      q: "author:Prometheus1993 -repo:Prometheus1993/my-portfolio",
      sort: "author-date",
      order: "desc",
      per_page: "10",
    });
    const response = await fetch(`https://api.github.com/search/commits?${query}`, {
      headers,
      next: { revalidate: 3600 },
      signal,
    });
    if (!response.ok) throw new Error("GitHub unavailable");
    const { items } = resultSchema.parse(await response.json());
    const item = items.find((item) =>
      item.repository.full_name.toLowerCase() !== "prometheus1993/my-portfolio"
    );
    if (!item) return Response.json(empty, { headers: noCache });

    // A cached search result can outlive a repository's public visibility.
    const slug = item.repository.full_name;
    const visibility = await fetch(`https://api.github.com/repos/${slug}`, { headers, cache: "no-store", signal });
    if (visibility.status === 404) return Response.json(empty, { headers: noCache });
    if (!visibility.ok) throw new Error("GitHub repository visibility unavailable");
    const repo = visibilitySchema.parse(await visibility.json());
    if (repo.private || repo.full_name.toLowerCase() !== slug.toLowerCase()) {
      return Response.json(empty, { headers: noCache });
    }

    const commit = {
      sha: item.sha,
      repository: slug.split("/")[1],
      message: item.commit.message.split(/\r?\n/)[0],
      date: item.commit.author.date,
      url: `https://github.com/${slug}/commit/${item.sha}`,
    };
    return Response.json({ commits: [commit] }, { headers: noCache });
  } catch {
    return Response.json(empty, { status: 503, headers: noCache });
  }
}
