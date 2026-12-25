import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { cache } from "react"
import { readGithub } from "@/lib/github"
import { githubHandle } from "@/lib/handles"
import { FromBrowser } from "./from-browser"
import { Screen } from "./screen"

// The title and the page both need the person, so one visit reads GitHub once.
const read = cache(readGithub)

export async function generateMetadata({ params }: PageProps<"/[username]">): Promise<Metadata> {
  const person = await read((await params).username)
  if (person === "missing") return { title: "Page not found" }
  if (person === "busy") return { title: "Portfolio", robots: { index: false } }
  const { name, username, bio, avatar_url } = person.profile
  const title = name || username, description = bio || `Projects and experience of ${title}.`
  return { title: { absolute: title }, description, openGraph: { type: "profile", title, description, images: [avatar_url] } }
}

export default async function PersonPage({ params, searchParams }: PageProps<"/[username]">) {
  const [{ username }, { template, preview }] = await Promise.all([params, searchParams])
  const person = await read(username)
  if (person === "missing") notFound()
  const wanted = { template: typeof template === "string" ? template : undefined, preview: preview === "1" }
  if (person === "busy") return <FromBrowser username={githubHandle(username)} {...wanted}/>
  return <Screen data={person} {...wanted}/>
}
