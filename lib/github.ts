import { githubHandle } from "./handles.ts"

/** What the designs know about a person before they add anything. Names follow GitHub's REST API. */
export type Profile = {
  username: string, name: string | null, bio: string | null, avatar_url: string
  website: string | null, location: string | null, email: string | null
}
export type Repo = {
  name: string, description: string | null, url: string, homepage: string | null
  language: string | null, topics: string[], stars: number
  created_at: string, updated_at: string, pushed_at?: string | null
}
export type PortfolioData = { profile: Profile, repos: Repo[] }
/** "missing" is a clear answer from GitHub. "busy" covers rate limits and outages, which pass. */
export type Reading = PortfolioData | "missing" | "busy"

type RawUser = {
  login: string, type: string, name: string | null, bio: string | null, avatar_url: string
  blog: string | null, location: string | null, email: string | null, public_repos: number
}
type RawRepo = {
  name: string, private: boolean, fork: boolean, archived: boolean, size: number, description: string | null
  html_url: string, homepage: string | null, language: string | null, topics?: string[], stargazers_count: number
  created_at: string, updated_at: string, pushed_at: string | null
}

const HOUR = 3600, PER_PAGE = 100, MOST_PAGES = 3, MOST_REPOS = 12

/** Public addresses only. A token raises the hourly limit and never widens what is read. */
async function ask<T>(path: string): Promise<T | "missing" | "busy"> {
  const token = process.env.GITHUB_TOKEN
  try {
    const answer = await fetch("https://api.github.com" + path, {
      headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      next: { revalidate: HOUR },
      signal: AbortSignal.timeout(10_000),
    })
    if (answer.ok) return await answer.json() as T
    if (answer.status !== 404) console.error(`GitHub answered ${answer.status} for ${path}`)
    return answer.status === 404 ? "missing" : "busy"
  } catch (error) {
    console.error(`GitHub could not be reached for ${path}`, error)
    return "busy"
  }
}

/** Work people use, that says what it is and is still moving, comes first. */
function weight(repo: RawRepo, now: number) {
  const years = Math.max(0, now - Date.parse(repo.pushed_at ?? repo.updated_at)) / (365 * 24 * HOUR * 1000)
  return 2 * Math.log2(1 + repo.stargazers_count) + (repo.description ? 2 : 0) + (repo.homepage ? 1.5 : 0)
    + (repo.topics?.length ? 0.5 : 0) + 3 / (1 + years) - (repo.archived ? 1 : 0)
}

/** The person's own public work. Forks, empty repositories and the profile README are left out. */
export function choose(repos: RawRepo[], username: string, now = Date.now()): Repo[] {
  return repos
    .filter(repo => !repo.private && !repo.fork && repo.size > 0 && repo.name.toLowerCase() !== username.toLowerCase())
    .map(repo => ({ repo, weight: weight(repo, now) }))
    .sort((a, b) => b.weight - a.weight || a.repo.name.localeCompare(b.repo.name))
    .slice(0, MOST_REPOS)
    .map(({ repo }) => ({
      name: repo.name, description: repo.description, url: repo.html_url, homepage: repo.homepage || null,
      language: repo.language, topics: repo.topics ?? [], stars: repo.stargazers_count,
      created_at: repo.created_at, updated_at: repo.updated_at, pushed_at: repo.pushed_at,
    }))
}

export async function readGithub(name: string): Promise<Reading> {
  const handle = githubHandle(name)
  if (!handle) return "missing"
  const user = await ask<RawUser>(`/users/${handle}`)
  if (user === "missing" || user === "busy") return user

  const pages = Math.min(MOST_PAGES, Math.ceil(user.public_repos / PER_PAGE))
  const lists = await Promise.all(Array.from({ length: pages }, (_, page) =>
    ask<RawRepo[]>(`/users/${handle}/repos?type=owner&sort=pushed&per_page=${PER_PAGE}&page=${page + 1}`)))
  const repos: RawRepo[] = []
  for (const list of lists) {
    // A portfolio with its projects missing looks finished and is wrong, so say GitHub is busy.
    if (list === "missing" || list === "busy") return "busy"
    repos.push(...list)
  }
  return {
    profile: {
      username: user.login, name: user.name, bio: user.bio, avatar_url: user.avatar_url,
      website: user.blog || null, location: user.location, email: user.email,
    },
    repos: choose(repos, user.login),
  }
}
