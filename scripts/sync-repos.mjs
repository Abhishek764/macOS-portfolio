// Regenerates lib/github-repos.json from the owner's public GitHub repositories.
// Usage: node scripts/sync-repos.mjs [github-user]
import { writeFileSync } from "node:fs"

const user = process.argv[2] ?? "Abhishek764"
const res = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`, {
  headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio-sync" },
})
if (!res.ok) throw new Error(`GitHub responded ${res.status}`)
const repos = (await res.json())
  .filter((r) => !r.fork && !r.archived && r.name !== user && (r.description || r.homepage))
  .map((r) => ({
    name: r.name,
    description: r.description ?? "",
    language: r.language ?? null,
    stars: r.stargazers_count,
    url: r.html_url,
    homepage: r.homepage || null,
    topics: r.topics ?? [],
    pushedAt: r.pushed_at.slice(0, 10),
  }))
writeFileSync(new URL("../lib/github-repos.json", import.meta.url), JSON.stringify(repos, null, 2) + "\n")
console.log(`wrote ${repos.length} repos`)
