"use client"

import { useEffect, useState } from "react"
import { Notice } from "@/app/notice"
import { readGithub, type PortfolioData } from "@/lib/github"
import { localDraft } from "@/templates/deck-data"
import { useMaking } from "@/templates/making"
import { Screen, type Wanted } from "./screen"

/** Kept for this tab, so moving between the screens does not ask GitHub again. */
const memory = (username: string) => "github:" + username.toLowerCase()
function remember(username: string, data: PortfolioData) {
  try { sessionStorage.setItem(memory(username), JSON.stringify(data)) } catch { /* Storage is full or blocked: ask again next time. */ }
}
function recall(username: string): PortfolioData | null {
  try { return JSON.parse(sessionStorage.getItem(memory(username)) ?? "null") } catch { return null }
}

/** When the limit ends, as the visitor's own clock shows it. Asking this does not count towards the limit. */
async function opensAt() {
  try {
    const { resources: { core } } = await (await fetch("https://api.github.com/rate_limit")).json()
    return core.remaining === 0 ? new Date(core.reset * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : ""
  } catch { return "" }
}

/** GitHub counts requests per connection. When the server has used up its share, the visitor's browser still has its own. */
export function FromBrowser({ username, ...wanted }: Wanted & { username: string }) {
  const [data, setData] = useState<PortfolioData>()
  const [stuck, setStuck] = useState<{ saved: boolean, time: string } | "missing">()
  const { ready } = useMaking()

  useEffect(() => {
    let active = true
    async function read() {
      const known = recall(username)
      const found = known ?? await readGithub(username)
      if (typeof found === "object") {
        if (!known) remember(username, found)
        if (active) setData(found)
        return
      }
      const [saved, time] = await Promise.all([localDraft(username).catch(() => undefined), opensAt()])
      if (active) setStuck(found === "missing" ? "missing" : { saved: !!saved, time })
    }
    void read()
    return () => { active = false }
  }, [username])
  // A design says so itself. Nothing else would close the making screen over this message.
  useEffect(() => { if (stuck) ready() }, [stuck, ready])

  if (data) return <Screen data={data} {...wanted}/>
  if (stuck === "missing") return <Notice title="There is no page here">Check the GitHub username in the address, or make a new portfolio.</Notice>
  if (!stuck) return <p className="sr-only" role="status">Reading GitHub</p>

  function goOn() {
    const alone: PortfolioData = {
      profile: { username, name: null, bio: null, avatar_url: `https://avatars.githubusercontent.com/${username}`, website: null, location: null, email: null },
      repos: [],
    }
    remember(username, alone)
    setData(alone)
  }
  return <Notice title={stuck.time ? "GitHub has reached its hourly limit" : "GitHub is not answering"} retry onContinue={stuck.saved ? goOn : undefined}>
    {stuck.time ? `It answers again at ${stuck.time}.` : "Try again in a few minutes."}
    {stuck.saved && " Your details are saved in this browser. You can wait, or continue without your GitHub projects."}
  </Notice>
}
