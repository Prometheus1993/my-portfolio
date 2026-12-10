import { z } from "zod";
import type { HarborActivity, HarborRepository } from "@/lib/github-harbor";

const account = "Prometheus1993";
const owner = account.toLowerCase();
const pageSize = 100;
const headers = { Accept: "application/vnd.github+json", "User-Agent": "jesus-obulan-portfolio" };
const fullName = z.string().regex(/^[\w.-]+\/[\w.-]+$/);
const repository = z.object({ id: z.number().int().positive(), full_name: fullName });
const repositoriesSchema = z.array(repository.extend({ private: z.boolean(), fork: z.boolean() }));
const commitsSchema = z.object({
  items: z.array(z.object({ sha: z.string().regex(/^[a-f0-9]{40}$/), repository })),
});

async function getPublicRepositories(signal: AbortSignal) {
  const repositories = new Map<number, HarborRepository>();
  for (let page = 1; ; page += 1) {
    const query = new URLSearchParams({ type: "owner", sort: "created", direction: "asc", per_page: String(pageSize), page: String(page) });
    // Verify current visibility before sending even previously fetched activity to the browser.
    const response = await fetch(`https://api.github.com/users/${account}/repos?${query}`, { headers, signal, cache: "no-store" });
    if (!response.ok) throw new Error("GitHub repositories unavailable");
    const repos = repositoriesSchema.parse(await response.json());
    for (const repo of repos) {
      if (!repo.private && !repo.fork && repo.full_name.toLowerCase().startsWith(`${owner}/`)) {
        repositories.set(repo.id, { id: repo.id, name: repo.full_name.split("/")[1], url: `https://github.com/${repo.full_name}` });
      }
    }
    if (repos.length < pageSize) return repositories;
  }
}

async function getCommits(signal: AbortSignal) {
  const query = new URLSearchParams({
    q: `author:${account} user:${account}`,
    sort: "author-date",
    order: "desc",
    per_page: String(pageSize),
  });
  const response = await fetch(`https://api.github.com/search/commits?${query}`, { headers, signal, next: { revalidate: 3600 } });
  if (!response.ok) throw new Error("GitHub commits unavailable");
  return commitsSchema.parse(await response.json()).items;
}

export async function GET() {
  const signal = AbortSignal.timeout(8000);
  const [repos, commits] = await Promise.allSettled([getPublicRepositories(signal), getCommits(signal)]);
  const activity: HarborActivity = { repositories: null, departures: null };
  if (repos.status === "fulfilled") {
    activity.repositories = [...repos.value.values()];
    if (commits.status === "fulfilled") {
      const unique = new Map<string, number>();
      for (const { sha, repository: repo } of commits.value) {
        const current = repos.value.get(repo.id);
        if (!current || current.url.toLowerCase() !== `https://github.com/${repo.full_name.toLowerCase()}` || unique.has(sha)) continue;
        unique.set(sha, repo.id);
        if (unique.size === 8) break;
      }
      activity.departures = Array.from(unique, ([sha, repositoryId]) => ({ sha, repositoryId })).reverse();
    }
  }
  return Response.json(activity, { status: activity.repositories ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
