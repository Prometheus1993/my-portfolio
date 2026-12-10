import assert from "node:assert/strict";
import test from "node:test";
import { GET } from "../src/app/api/github/commits/route.ts";

function item(char, message = "feat: add training history\n\nCommit details") {
  return {
    sha: char.repeat(40),
    repository: { full_name: "Prometheus1993/solace-os" },
    commit: { message, author: { date: "2026-11-13T16:00:00Z", email: "not-for-the-feed@example.com" } },
  };
}

test("public commit feed excludes the portfolio and returns only the latest remaining commit", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async (url, options) => {
    const parsed = new URL(url);
    assert.equal(parsed.hostname, "api.github.com");
    assert.equal(options.headers.Authorization, undefined);
    if (parsed.pathname.startsWith("/repos/")) {
      assert.equal(parsed.pathname, "/repos/Prometheus1993/solace-os");
      assert.equal(options.cache, "no-store");
      return Response.json({ full_name: "Prometheus1993/solace-os", private: false });
    }
    assert.equal(parsed.searchParams.get("q"), "author:Prometheus1993 -repo:Prometheus1993/my-portfolio");
    assert.equal(parsed.searchParams.get("sort"), "author-date");
    assert.equal(options.next.revalidate, 3600);
    const portfolio = item("f");
    portfolio.repository.full_name = "Prometheus1993/My-Portfolio";
    return Response.json({ items: [portfolio, item("a"), item("b"), item("c")] });
  };
  const response = await GET();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  const { commits } = await response.json();
  assert.equal(commits.length, 1);
  assert.deepEqual(commits[0], {
    sha: "a".repeat(40), repository: "solace-os", message: "feat: add training history",
    date: "2026-11-13T16:00:00Z", url: `https://github.com/Prometheus1993/solace-os/commit/${"a".repeat(40)}`,
  });
});

test("unavailable or malformed upstream data fails gracefully without caching the error", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  const invalidLink = item("a");
  invalidLink.repository.full_name = "https://other.example/path";
  const invalidDate = item("a");
  invalidDate.commit.author.date = "not a date";
  for (const fetcher of [
    async () => new Response(null, { status: 403 }),
    async () => { throw new Error("Network unavailable"); },
    async () => Response.json({ items: [invalidLink] }),
    async () => Response.json({ items: [invalidDate] }),
  ]) {
    globalThis.fetch = fetcher;
    const response = await GET();
    assert.equal(response.status, 503);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    assert.deepEqual(await response.json(), { commits: [] });
  }
});

test("an account without matching commits returns an empty successful feed", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async () => Response.json({ items: [] });
  const response = await GET();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { commits: [] });
});

test("a cached commit is withheld if the repository is no longer public or cannot be confirmed", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  for (const [visibility, status] of [
    [new Response(null, { status: 404 }), 200],
    [Response.json({ full_name: "Prometheus1993/solace-os", private: true }), 200],
    [Response.json({ full_name: "AnotherOwner/solace-os", private: false }), 200],
    [new Response(null, { status: 429 }), 503],
  ]) {
    globalThis.fetch = async (url) => new URL(url).pathname.startsWith("/repos/")
      ? visibility : Response.json({ items: [item("a")] });
    const response = await GET();
    assert.equal(response.status, status);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    assert.deepEqual(await response.json(), { commits: [] });
  }
});
