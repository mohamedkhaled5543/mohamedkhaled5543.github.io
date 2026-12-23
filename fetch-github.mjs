#!/usr/bin/env node
/**
 * Refresh github.json from the GitHub REST API.
 * Run by .github/workflows/update-github-data.yml daily at 04:17 UTC and on changes
 * to this script. Can also be run locally
 * with: GITHUB_TOKEN=... node fetch-github.mjs
 *
 * Only public data is read. Nothing here is invented: if the API fails, the
 * script exits non-zero and the workflow leaves the last good snapshot alone.
 */
import { writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const user = process.env.GH_USER || "mohamedkhaled5543";
const token = process.env.GITHUB_TOKEN || "";
const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-data-refresh" };
if (token) headers.Authorization = `Bearer ${token}`;

const get = async (path) => {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`${path} -> HTTP ${res.status} ${res.statusText}`);
  return res.json();
};

const [profile, repos] = await Promise.all([
  get(`/users/${user}`),
  get(`/users/${user}/repos?per_page=100&sort=pushed`),
]);

if (!Array.isArray(repos)) throw new Error("repos response was not an array");
if (!repos.length) throw new Error("no public repositories returned; refusing to write an empty snapshot");

const clean = repos
  .map((r) => ({
    name: r.name,
    description: r.description || "",
    html_url: r.html_url,
    language: r.language || null,
    stars: r.stargazers_count || 0,
    forks: r.forks_count || 0,
    topics: Array.isArray(r.topics) ? r.topics : [],
    fork: Boolean(r.fork),
    archived: Boolean(r.archived),
    pushed_at: r.pushed_at,
    updated_at: r.updated_at,
    created_at: r.created_at,
  }))
  .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));

const payload = {
  generated_at: new Date().toISOString(),
  source: "github-rest-api",
  user: {
    login: profile.login,
    name: profile.name || null,
    html_url: profile.html_url,
    public_repos: profile.public_repos,
    followers: profile.followers,
    created_at: profile.created_at,
  },
  totals: {
    repos: profile.public_repos,
    tracked: clean.length,
    stars: clean.reduce((n, r) => n + r.stars, 0),
    forks: clean.reduce((n, r) => n + r.forks, 0),
    languages: [...new Set(clean.map((r) => r.language).filter(Boolean))].sort(),
  },
  repos: clean,
};

const out = join(root, "github.json");
try {
  const prev = JSON.parse(readFileSync(out, "utf8"));
  if (prev.generated_at === payload.generated_at) payload.generated_at = new Date().toISOString();
} catch {
  /* first run */
}

writeFileSync(out, JSON.stringify(payload, null, 2) + "\n");
console.log(
  `wrote github.json: ${payload.totals.repos} repos, ${payload.totals.stars} stars, ${payload.totals.languages.length} languages`
);
